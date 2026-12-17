import 'server-only';

import { ConflictError, NotFoundError, ValidationError } from '@/server/core/errors';
import type { ILogger } from '@/server/core/logger';
import type { IUnitOfWork } from '@/server/core/unit-of-work';
import { AdminProductMapper } from '@/server/modules/catalog/admin-product.mapper';
import type { Category, Product, ProductUpdate } from '@/server/modules/catalog/catalog.types';
import type { ICategoryRepository } from '@/server/modules/catalog/category.repository';
import type { ICollectionRepository } from '@/server/modules/catalog/collection.repository';
import type { IMetalRepository } from '@/server/modules/catalog/metal.repository';
import type { IProductImageRepository } from '@/server/modules/catalog/product-image.repository';
import type { IProductVariantRepository } from '@/server/modules/catalog/product-variant.repository';
import type { IProductRepository } from '@/server/modules/catalog/product.repository';
import { productImagePaths, type MediaService } from '@/server/modules/media/media.service';
import type { IOrderRepository } from '@/server/modules/orders/order.repository';
import { ADMIN_PAGE_SIZE, METAL_OPTIONAL_CATEGORY } from '@/shared/constants/admin';
import type {
  AdminProductEditDto,
  AdminProductListItemDto,
  AdminProductOptionsDto,
} from '@/shared/dto/admin.dto';
import type { AdminProductsQuery } from '@/shared/schemas/admin-products-query';
import type { ProductFormData } from '@/shared/schemas/product-form';
import { pageWindow, type Paginated } from '@/shared/types/paginated';

export type AdminProductServiceDeps = {
  products: IProductRepository;
  variants: IProductVariantRepository;
  images: IProductImageRepository;
  categories: Pick<ICategoryRepository, 'findById' | 'listAll'>;
  collections: Pick<ICollectionRepository, 'findById' | 'listAll'>;
  metals: Pick<IMetalRepository, 'findById' | 'findByCode' | 'listAll'>;
  orders: Pick<IOrderRepository, 'countByProduct'>;
  media: Pick<MediaService, 'inspectStaged' | 'commitProductImage' | 'removeByUrls' | 'publicUrl'>;
  uow: IUnitOfWork;
  logger: ILogger;
};

type StagedSizes = ReadonlyMap<string, { width: number; height: number }>;
type FieldErrors = Record<string, string[]>;

/** Новое фото, записанное в БД: после коммита его файл переносится из черновиков */
type PendingImage = { uploadId: string; imageId: number };

/** Товары в админке (TECH.md §4.11.1): список, форма, деактивация, жёсткое удаление. */
export class AdminProductService {
  constructor(private readonly deps: AdminProductServiceDeps) {}

  list(query: AdminProductsQuery): Paginated<AdminProductListItemDto> {
    const { products } = this.deps;
    const total = products.countAdmin(query);
    const window = pageWindow(query.page, total, ADMIN_PAGE_SIZE);
    return {
      items: products
        .findAdminPage(query, window.limit, window.offset)
        .map((entry) => AdminProductMapper.toListItemDto(entry)),
      total,
      page: window.page,
      totalPages: window.totalPages,
    };
  }

  options(): AdminProductOptionsDto {
    const { categories, collections, metals } = this.deps;
    return AdminProductMapper.toOptionsDto(
      categories.listAll(),
      collections.listAll(),
      metals.listAll(),
    );
  }

  getForEdit(id: number): AdminProductEditDto | null {
    const product = this.deps.products.findById(id);
    if (!product) return null;
    return AdminProductMapper.toEditDto(product, {
      metal: product.metalId === null ? null : this.deps.metals.findById(product.metalId),
      variants: this.deps.variants.listByProduct(id),
      images: this.deps.images.listByProduct(id),
      inOrders: this.deps.orders.countByProduct(id) > 0,
    });
  }

  /**
   * Создание (id = null) и редактирование товара. Проверки, которых нет в схеме формы:
   * ссылки на категорию и коллекцию, металл (кроме сертификатов), уникальность slug и артикула,
   * варианты по признаку «есть размеры» категории, фото-черновики. Товар, варианты и строки фото —
   * одна транзакция; файлы новых фото переносятся из черновиков после неё.
   */
  async save(id: number | null, data: ProductFormData): Promise<{ id: number }> {
    const existing = id === null ? null : this.deps.products.findById(id);
    if (id !== null && !existing) throw new NotFoundError('Товар не найден');

    const { category, metalId, errors } = this.checkReferences(existing, data);
    const staged = await this.inspectStaged(existing, data, errors);
    if (Object.keys(errors).length > 0 || !category) throw new ValidationError(undefined, errors);

    const { product, pending, removedUrls } = this.withUniqueGuard(() =>
      this.deps.uow.run(() => this.persist(existing, data, metalId, staged)),
    );
    await this.commitImages(product.id, pending);
    await this.deps.media.removeByUrls(removedUrls);
    return { id: product.id };
  }

  /** Мягкое удаление (TECH.md §4.11.1): is_active = 0 — товар пропадает с витрины. */
  setActive(id: number, active: boolean): void {
    if (!this.deps.products.findById(id)) throw new NotFoundError('Товар не найден');
    this.deps.products.setActive(id, active);
  }

  /** Жёсткое удаление — только если товара нет в заказах; файлы фото удаляются. */
  async delete(id: number): Promise<void> {
    if (!this.deps.products.findById(id)) throw new NotFoundError('Товар не найден');
    const orders = this.deps.orders.countByProduct(id);
    if (orders > 0) {
      throw new ConflictError(
        `Товар есть в заказах (${String(orders)}) — удалить нельзя, только деактивировать`,
      );
    }
    const urls = this.deps.images
      .listByProduct(id)
      .flatMap((image) => [image.path, image.thumbPath]);
    this.deps.uow.run(() => {
      this.deps.products.delete(id);
    });
    await this.deps.media.removeByUrls(urls);
  }

  private checkReferences(existing: Product | null, data: ProductFormData) {
    const errors: FieldErrors = {};
    const add = (field: string, message: string) => {
      (errors[field] ??= []).push(message);
    };

    const category = this.deps.categories.findById(data.categoryId);
    if (!category) add('categoryId', 'Категория не найдена');
    if (data.collectionId !== null && !this.deps.collections.findById(data.collectionId)) {
      add('collectionId', 'Коллекция не найдена');
    }
    const metal = data.metal ? this.deps.metals.findByCode(data.metal) : null;
    if (!data.metal && category && category.slug !== METAL_OPTIONAL_CATEGORY) {
      add('metal', 'Выберите металл');
    }

    const bySlug = this.deps.products.findBySlug(data.slug);
    if (bySlug && bySlug.id !== existing?.id) {
      add('slug', `Такой slug уже у товара «${bySlug.name}»`);
    }
    const bySku = this.deps.products.findBySku(data.sku);
    if (bySku && bySku.id !== existing?.id) {
      add('sku', `Такой артикул уже у товара «${bySku.name}»`);
    }
    if (category) this.checkVariants(category, data, add);
    return { category, metalId: metal?.id ?? null, errors };
  }

  /** У категории с размерами — размер у каждого варианта; без размеров — один остаток. */
  private checkVariants(
    category: Category,
    data: ProductFormData,
    add: (field: string, message: string) => void,
  ): void {
    if (category.hasSizes) {
      data.variants.forEach((variant, index) => {
        if (variant.size === null) add(`variants.${String(index)}.size`, 'Укажите размер');
      });
    } else if (data.variants.length !== 1 || data.variants[0]?.size !== null) {
      add('variants', 'У категории без размеров — один вариант без размера');
    }
  }

  /** Сохранённые фото — только этого товара; черновики — существующие. */
  private async inspectStaged(
    existing: Product | null,
    data: ProductFormData,
    errors: FieldErrors,
  ): Promise<StagedSizes> {
    const ownImageIds = new Set(
      existing ? this.deps.images.listByProduct(existing.id).map((image) => image.id) : [],
    );
    const staged = new Map<string, { width: number; height: number }>();
    for (const [index, image] of data.images.entries()) {
      const field = `images.${String(index)}`;
      if (image.id !== undefined && !ownImageIds.has(image.id)) {
        (errors[field] ??= []).push('Фото не найдено — обновите страницу');
      }
      if (image.uploadId !== undefined) {
        const size = await this.deps.media.inspectStaged(image.uploadId);
        if (size) staged.set(image.uploadId, size);
        else (errors[field] ??= []).push('Загрузка устарела — добавьте фото заново');
      }
    }
    return staged;
  }

  private persist(
    existing: Product | null,
    data: ProductFormData,
    metalId: number | null,
    staged: StagedSizes,
  ): { product: Product; pending: PendingImage[]; removedUrls: string[] } {
    const fields: ProductUpdate = {
      sku: data.sku,
      slug: data.slug,
      name: data.name,
      description: data.description,
      careText: data.careText,
      categoryId: data.categoryId,
      collectionId: data.collectionId,
      metalId,
      metalColor: data.metalColor,
      purity: data.purity,
      insertName: data.insertName,
      weightG: data.weightG,
      widthMm: data.widthMm,
      price: data.price,
      oldPrice: data.oldPrice,
      isNew: data.isNew,
      isActive: data.isActive,
    };
    const product = existing
      ? this.deps.products.update(existing.id, fields)
      : this.deps.products.create({ ...fields, popularity: 0 });
    this.syncVariants(product.id, data.variants);
    return { product, ...this.syncImages(product.id, data.images, staged) };
  }

  /** Варианты сопоставляются по размеру: остаток обновляется, лишние удаляются, новые создаются. */
  private syncVariants(productId: number, variants: ProductFormData['variants']): void {
    const current = this.deps.variants.listByProduct(productId);
    for (const variant of variants) {
      const match = current.find((candidate) => candidate.size === variant.size);
      if (match) this.deps.variants.updateStock(match.id, variant.stock);
      else this.deps.variants.create({ productId, size: variant.size, stock: variant.stock });
    }
    for (const variant of current) {
      if (!variants.some((candidate) => candidate.size === variant.size)) {
        this.deps.variants.delete(variant.id);
      }
    }
  }

  /** Порядок фото — порядок в форме (первое — основное); убранные удаляются вместе с файлами. */
  private syncImages(
    productId: number,
    images: ProductFormData['images'],
    staged: StagedSizes,
  ): { pending: PendingImage[]; removedUrls: string[] } {
    const kept = new Set(images.flatMap((image) => (image.id === undefined ? [] : [image.id])));
    const removedUrls: string[] = [];
    for (const image of this.deps.images.listByProduct(productId)) {
      if (kept.has(image.id)) continue;
      this.deps.images.delete(image.id);
      removedUrls.push(image.path, image.thumbPath);
    }

    const pending: PendingImage[] = [];
    images.forEach((image, sortOrder) => {
      const alt = image.alt || null;
      if (image.id !== undefined) {
        this.deps.images.update(image.id, { alt, sortOrder });
        return;
      }
      const size = image.uploadId === undefined ? undefined : staged.get(image.uploadId);
      if (image.uploadId === undefined || !size) return;
      const paths = productImagePaths(productId, image.uploadId);
      const row = this.deps.images.create({
        productId,
        path: this.deps.media.publicUrl(paths.full),
        thumbPath: this.deps.media.publicUrl(paths.thumb),
        alt,
        width: size.width,
        height: size.height,
        sortOrder,
      });
      pending.push({ uploadId: image.uploadId, imageId: row.id });
    });
    return { pending, removedUrls };
  }

  /** Файлы — после коммита; не перенёсся — строку фото убираем, чтобы не было битой картинки. */
  private async commitImages(productId: number, pending: readonly PendingImage[]): Promise<void> {
    for (const image of pending) {
      try {
        await this.deps.media.commitProductImage(image.uploadId, productId);
      } catch (error) {
        this.deps.logger.error(
          `Фото ${image.uploadId} товара ${String(productId)} не сохранено`,
          error,
        );
        this.deps.images.delete(image.imageId);
      }
    }
  }

  /** Гонка двух сохранений: UNIQUE в БД сработал после нашей проверки — та же понятная ошибка. */
  private withUniqueGuard<T>(work: () => T): T {
    try {
      return work();
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      if (message.includes('UNIQUE constraint failed: products.slug')) {
        throw new ValidationError(undefined, { slug: ['Такой slug уже занят'] });
      }
      if (message.includes('UNIQUE constraint failed: products.sku')) {
        throw new ValidationError(undefined, { sku: ['Такой артикул уже занят'] });
      }
      throw error;
    }
  }
}
