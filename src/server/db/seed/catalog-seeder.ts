import 'server-only';

import { createHash, randomUUID } from 'node:crypto';

import type { Repositories } from '@/server/container';
import type { IUnitOfWork } from '@/server/core/unit-of-work';
import { SEED_CATEGORIES, SEED_COLLECTIONS, SEED_METALS } from '@/server/db/seed/catalog-data';
import type { IPlaceholderGenerator } from '@/server/db/seed/placeholder-generator';
import { buildAttributes, buildDescription, buildVariants } from '@/server/db/seed/product-details';
import { SEED_PRODUCTS, type SeedProduct } from '@/server/db/seed/products-data';
import { createRandom, hashString } from '@/server/db/seed/random';
import { PRODUCT_REVIEWS, STORE_REVIEWS, type SeedReview } from '@/server/db/seed/reviews-data';
import type { ISeedPhotos } from '@/server/db/seed/seed-photos';
import type { Category, Collection, Metal } from '@/server/modules/catalog/catalog.types';
import type { IFileStorage } from '@/server/modules/media/file.storage';
import type { MetalCode } from '@/shared/constants/catalog';
import { rublesToKopecks } from '@/shared/pricing/money';
import { slugify } from '@/lib/transliterate';

export type SeedCounts = { created: number; existing: number };

export type SeedReport = Record<
  | 'metals'
  | 'categories'
  | 'collections'
  | 'products'
  | 'variants'
  | 'reviews'
  | 'productImages'
  | 'categoryImages',
  SeedCounts
>;

export type CatalogSeederDeps = {
  repositories: Repositories;
  uow: IUnitOfWork;
  storage: IFileStorage;
  placeholders: IPlaceholderGenerator;
  photos: ISeedPhotos;
  now?: () => Date;
};

type References = {
  metals: ReadonlyMap<MetalCode, Metal>;
  categories: ReadonlyMap<string, Category>;
  collections: ReadonlyMap<string, Collection>;
};

/** Настоящие фото категорий по slug; null — фото нет, будет плейсхолдер */
type CategoryPhotos = ReadonlyMap<string, Buffer | null>;

const DAY_MS = 86_400_000;
const SEED_CATEGORY_FILE = /^categories\/([a-z-]+?)(?:-[0-9a-f]{8})?\.webp$/;

/**
 * Файл изображения категории, которое кладёт сид: плейсхолдер — {slug}.webp, настоящее фото —
 * {slug}-{хэш}.webp. Новое фото получает новый URL, и кэш next/image (4 часа) не покажет старое.
 */
export function categoryImagePath(slug: string, photo: Buffer | null = null): string {
  if (!photo) return `categories/${slug}.webp`;
  const hash = createHash('sha256').update(photo).digest('hex').slice(0, 8);
  return `categories/${slug}-${hash}.webp`;
}

function required<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw new Error(`Сид: не найден ${what}`);
  return value;
}

/**
 * Сид каталога (TECH.md §6.4). Идемпотентен: сущности ищутся по естественным ключам
 * (код, slug, артикул) и создаются только при отсутствии; существующие не перезаписываются.
 * Исключение — изображение категории, которое сид положил сам: его сменит настоящее фото из photos/.
 */
export class CatalogSeeder {
  private readonly now: () => Date;

  constructor(private readonly deps: CatalogSeederDeps) {
    this.now = deps.now ?? (() => new Date());
  }

  async run(): Promise<SeedReport> {
    const report = createEmptyReport();
    // Чтение файлов асинхронное, а транзакция синхронная — фото категорий читаем заранее
    const categoryPhotos: CategoryPhotos = new Map(
      await Promise.all(
        SEED_CATEGORIES.map(
          async ({ slug }) => [slug, await this.deps.photos.category(slug)] as const,
        ),
      ),
    );
    // Записи — одной транзакцией; генерация фото асинхронная, поэтому идёт после неё
    this.deps.uow.run(() => {
      const references = this.seedReferences(report, categoryPhotos);
      for (const product of SEED_PRODUCTS) this.ensureProduct(product, references, report);
      this.seedReviews(report);
    });
    await this.seedCategoryImages(report, categoryPhotos);
    await this.seedProductImages(report);
    return report;
  }

  private seedReferences(report: SeedReport, categoryPhotos: CategoryPhotos): References {
    const { metals, categories, collections } = this.deps.repositories;
    return {
      metals: new Map(
        SEED_METALS.map((data) => [
          data.code,
          ensure(report.metals, metals.findByCode(data.code), () => metals.create(data)),
        ]),
      ),
      categories: new Map(
        SEED_CATEGORIES.map((data) => [
          data.slug,
          ensure(report.categories, categories.findBySlug(data.slug), () =>
            categories.create({
              slug: data.slug,
              name: data.name,
              description: data.description,
              imagePath: this.deps.storage.publicUrl(
                categoryImagePath(data.slug, categoryPhotos.get(data.slug) ?? null),
              ),
              hasSizes: data.sizes !== null,
              sortOrder: data.sortOrder,
              isActive: true,
            }),
          ),
        ]),
      ),
      collections: new Map(
        SEED_COLLECTIONS.map((data) => [
          data.slug,
          ensure(report.collections, collections.findBySlug(data.slug), () =>
            collections.create({ ...data, isActive: true }),
          ),
        ]),
      ),
    };
  }

  private ensureProduct(def: SeedProduct, refs: References, report: SeedReport): void {
    const { products, productVariants } = this.deps.repositories;
    if (products.findBySku(def.sku)) {
      report.products.existing++;
      return;
    }
    const random = createRandom(hashString(def.sku));
    const category = required(refs.categories.get(def.category), `категория ${def.category}`);
    const collection = def.collection
      ? required(refs.collections.get(def.collection), `коллекция ${def.collection}`)
      : null;
    const metal = def.material
      ? required(refs.metals.get(def.material.metal), `металл ${def.material.metal}`)
      : null;
    const daysAgo = def.isNew ? random.int(3, 30) : random.int(45, 400);
    // случайное время внутри дня — чтобы у товаров не совпадали created_at
    const ageMs = daysAgo * DAY_MS + random.int(0, 86_399) * 1000;

    const product = products.create({
      sku: def.sku,
      slug: def.slug ?? slugify(def.name),
      name: def.name,
      description: buildDescription(def, collection?.name ?? null, random),
      careText: null,
      categoryId: category.id,
      collectionId: collection?.id ?? null,
      metalId: metal?.id ?? null,
      metalColor: def.material?.color ?? null,
      purity: def.material?.purity ?? null,
      insertName: def.insert,
      ...buildAttributes(def.category, random),
      price: rublesToKopecks(def.priceRub),
      oldPrice: def.oldPriceRub === null ? null : rublesToKopecks(def.oldPriceRub),
      isNew: def.isNew,
      isActive: true,
      popularity: def.isNew ? random.int(5, 80) : random.int(20, 250),
      createdAt: new Date(this.now().getTime() - ageMs),
    });
    report.products.created++;

    const categoryDef = required(
      SEED_CATEGORIES.find((item) => item.slug === def.category),
      `описание категории ${def.category}`,
    );
    for (const variant of buildVariants(categoryDef, random)) {
      productVariants.create({ productId: product.id, ...variant });
      report.variants.created++;
    }
  }

  private seedReviews(report: SeedReport): void {
    const { reviews, products } = this.deps.repositories;
    if (reviews.countStoreReviews() === 0) {
      for (const review of STORE_REVIEWS) this.createReview(review, null, report);
    } else {
      report.reviews.existing += reviews.countStoreReviews();
    }
    for (const [sku, productReviews] of Object.entries(PRODUCT_REVIEWS)) {
      const product = required(products.findBySku(sku) ?? undefined, `товар ${sku}`);
      const count = reviews.countByProduct(product.id);
      if (count > 0) {
        report.reviews.existing += count;
        continue;
      }
      for (const review of productReviews) this.createReview(review, product.id, report);
    }
  }

  private createReview(review: SeedReview, productId: number | null, report: SeedReport): void {
    this.deps.repositories.reviews.create({
      productId,
      authorName: review.authorName,
      text: review.text,
      rating: review.rating,
      isPublished: true,
      createdAt: new Date(this.now().getTime() - review.daysAgo * DAY_MS),
    });
    report.reviews.created++;
  }

  private async seedCategoryImages(
    report: SeedReport,
    categoryPhotos: CategoryPhotos,
  ): Promise<void> {
    const { storage, placeholders, repositories } = this.deps;
    for (const def of SEED_CATEGORIES) {
      const category = repositories.categories.findBySlug(def.slug);
      const currentPath = category && this.seededCategoryFile(def.slug, category.imagePath);
      // Фото, заменённое в админке, сид не трогает
      if (!category || !currentPath) continue;
      const photo = categoryPhotos.get(def.slug) ?? null;
      const relativePath = categoryImagePath(def.slug, photo);
      if (currentPath === relativePath && (await storage.exists(relativePath))) {
        report.categoryImages.existing++;
        continue;
      }
      await storage.save(relativePath, photo ?? (await placeholders.categoryImage(def.name)));
      if (currentPath !== relativePath) {
        // Настоящее фото сменяет плейсхолдер и в уже созданной базе — достаточно db:seed
        repositories.categories.update(category.id, {
          slug: category.slug,
          name: category.name,
          description: category.description,
          imagePath: storage.publicUrl(relativePath),
          hasSizes: category.hasSizes,
          isActive: category.isActive,
        });
        await storage.remove(currentPath);
      }
      report.categoryImages.created++;
    }
  }

  /** Путь в хранилище, если изображение категории положил сид; загрузки админки — UUID-имена. */
  private seededCategoryFile(slug: string, imageUrl: string | null): string | null {
    const prefix = this.deps.storage.publicUrl('');
    const relativePath = imageUrl?.startsWith(prefix) ? imageUrl.slice(prefix.length) : null;
    return relativePath && SEED_CATEGORY_FILE.exec(relativePath)?.[1] === slug
      ? relativePath
      : null;
  }

  private async seedProductImages(report: SeedReport): Promise<void> {
    const { repositories, storage, placeholders, uow } = this.deps;
    for (const def of SEED_PRODUCTS) {
      const product = repositories.products.findBySku(def.sku);
      if (!product) continue;
      const existing = repositories.productImages.countByProduct(product.id);
      if (existing > 0) {
        report.productImages.existing += existing;
        continue;
      }
      const label = repositories.categories.findById(product.categoryId)?.name ?? '';
      const count = createRandom(hashString(`${def.sku}:images`)).int(2, 3);
      const generated = await Promise.all(
        Array.from({ length: count }, (_, variant) => placeholders.productImage(label, variant)),
      );
      const saved = await Promise.all(
        generated.map(async (image, index) => {
          const base = `products/${String(product.id)}/${randomUUID()}`;
          const [path, thumbPath] = await Promise.all([
            storage.save(`${base}-1600.webp`, image.full),
            storage.save(`${base}-600.webp`, image.thumb),
          ]);
          return { path, thumbPath, width: image.width, height: image.height, sortOrder: index };
        }),
      );
      uow.run(() => {
        for (const image of saved) {
          repositories.productImages.create({
            productId: product.id,
            alt: `${product.name} — фото ${String(image.sortOrder + 1)}`,
            ...image,
          });
        }
      });
      report.productImages.created += saved.length;
    }
  }
}

function ensure<T>(counts: SeedCounts, existing: T | null, create: () => T): T {
  if (existing) {
    counts.existing++;
    return existing;
  }
  counts.created++;
  return create();
}

function createEmptyReport(): SeedReport {
  const counts = (): SeedCounts => ({ created: 0, existing: 0 });
  return {
    metals: counts(),
    categories: counts(),
    collections: counts(),
    products: counts(),
    variants: counts(),
    reviews: counts(),
    productImages: counts(),
    categoryImages: counts(),
  };
}
