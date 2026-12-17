import 'server-only';

import type { Category, Collection, Metal, Product } from '@/server/modules/catalog/catalog.types';
import { CatalogQueryMapper } from '@/server/modules/catalog/catalog-query.mapper';
import { CategoryMapper } from '@/server/modules/catalog/category.mapper';
import type { ICategoryRepository } from '@/server/modules/catalog/category.repository';
import { CollectionMapper } from '@/server/modules/catalog/collection.mapper';
import type { ICollectionRepository } from '@/server/modules/catalog/collection.repository';
import { MetalMapper } from '@/server/modules/catalog/metal.mapper';
import type { IMetalRepository } from '@/server/modules/catalog/metal.repository';
import type { IProductImageRepository } from '@/server/modules/catalog/product-image.repository';
import type { CatalogScope } from '@/server/modules/catalog/product-query.builder';
import type { IProductVariantRepository } from '@/server/modules/catalog/product-variant.repository';
import { ProductMapper } from '@/server/modules/catalog/product.mapper';
import type { IProductRepository } from '@/server/modules/catalog/product.repository';
import { sizeLabel, sizeTitle } from '@/shared/constants/labels';
import type {
  CatalogFacetsDto,
  CatalogPageDto,
  ProductCardDto,
  ProductPageDto,
  SitemapProductDto,
} from '@/shared/dto/catalog.dto';
import { CATALOG_PAGE_SIZE } from '@/shared/constants/catalog';
import type { CatalogQuery } from '@/shared/utils/catalog-query';

/** Какую выдачу показывает страница: категорию, новинки или результаты поиска. */
export type CatalogArea = {
  categorySlug?: string;
  onlyNew?: boolean;
  search?: string;
};

const SIMILAR_LIMIT = 4;

export class ProductService {
  constructor(
    private readonly products: IProductRepository,
    private readonly images: IProductImageRepository,
    private readonly variants: IProductVariantRepository,
    private readonly categories: ICategoryRepository,
    private readonly collections: ICollectionRepository,
    private readonly metals: IMetalRepository,
  ) {}

  /**
   * Страница каталога с фильтрами из URL. Номер страницы за пределами выдачи
   * прижимается к последней. null — категория не существует или скрыта (→ 404).
   */
  getCatalogPage(query: CatalogQuery, area: CatalogArea): CatalogPageDto | null {
    const category = area.categorySlug ? this.categories.findBySlug(area.categorySlug) : null;
    if (area.categorySlug && !category?.isActive) return null;

    const scope: CatalogScope = {
      ...(category && { categoryId: category.id }),
      ...(area.onlyNew && { onlyNew: true }),
      ...(area.search && { search: area.search }),
    };
    const collections = this.collections.listActive();
    const metals = this.metals.listAll();
    const filter = CatalogQueryMapper.toFilter(query, scope, {
      collections,
      metals,
      sizesAllowed: category?.hasSizes ?? false,
    });

    const total = this.products.countCatalog(filter);
    const pageCount = Math.max(1, Math.ceil(total / CATALOG_PAGE_SIZE));
    const page = Math.min(query.page, pageCount);
    const products = this.products.findCatalogPage(
      filter,
      query.sort,
      CATALOG_PAGE_SIZE,
      (page - 1) * CATALOG_PAGE_SIZE,
    );

    return {
      category: category ? CategoryMapper.toDto(category) : null,
      items: this.toCards(products),
      total,
      page,
      pageCount,
      facets: this.buildFacets(scope, category, collections, metals),
    };
  }

  /** Новинки для главной: только is_new, свежие первыми. */
  listNewArrivals(limit: number): ProductCardDto[] {
    return this.toCards(this.products.listNew(limit));
  }

  /**
   * Карточки по списку id — для избранного и «недавно просмотренных» (TECH.md §4.4, §4.6).
   * Порядок — как в запросе; неактивные и несуществующие товары пропускаются.
   */
  listCardsByIds(ids: readonly number[]): ProductCardDto[] {
    const unique = [...new Set(ids)];
    const byId = new Map(
      this.products.findActiveByIds(unique).map((product) => [product.id, product]),
    );
    return this.toCards(unique.flatMap((id) => byId.get(id) ?? []));
  }

  /** Товары витрины для sitemap.xml (TECH.md §11.2.9): скрытые и из скрытых категорий не попадают. */
  listSitemapEntries(): SitemapProductDto[] {
    return this.products
      .listVisible()
      .map((product) => ({ slug: product.slug, updatedAt: product.updatedAt.toISOString() }));
  }

  /** Карточка товара и похожие; null — товар не найден или неактивен (→ 404). */
  getProductPage(slug: string): ProductPageDto | null {
    const product = this.products.findActiveBySlug(slug);
    if (!product) return null;
    const category = this.categories.findById(product.categoryId);
    if (!category) return null;

    const details = ProductMapper.toDetailsDto(product, {
      category,
      collection: product.collectionId ? this.collections.findById(product.collectionId) : null,
      metal: product.metalId ? this.metals.findById(product.metalId) : null,
      images: this.images.listByProduct(product.id),
      variants: this.variants.listByProduct(product.id),
    });
    return {
      product: details,
      similar: this.toCards(this.products.listSimilar(product, SIMILAR_LIMIT)),
    };
  }

  private buildFacets(
    scope: CatalogScope,
    category: Category | null,
    collections: readonly Collection[],
    metals: readonly Metal[],
  ): CatalogFacetsDto {
    const facets = this.products.findFacets(scope);
    const categorySlug = category?.slug ?? null;
    return {
      categories: this.categories.listActive().map((item) => CategoryMapper.toDto(item)),
      collections: collections.map((item) => CollectionMapper.toDto(item)),
      metals: metals
        .filter((metal) => facets.metalIds.includes(metal.id))
        .map((metal) => MetalMapper.toDto(metal)),
      // блок размеров — только для категорий с размерами (TECH.md §4.3.1)
      sizes: category?.hasSizes
        ? facets.sizes.map((value) => ({ value, label: sizeLabel(categorySlug, value) }))
        : [],
      sizeTitle: sizeTitle(categorySlug),
      priceRange: CatalogQueryMapper.toPriceRangeRub(facets.priceMin, facets.priceMax),
    };
  }

  /** Карточки сетки: фото и варианты — двумя запросами на всю страницу. */
  private toCards(products: readonly Product[]): ProductCardDto[] {
    if (products.length === 0) return [];
    const ids = products.map((product) => product.id);
    const imagesByProduct = Map.groupBy(
      this.images.listByProducts(ids),
      (image) => image.productId,
    );
    const variantsByProduct = Map.groupBy(
      this.variants.listByProducts(ids),
      (variant) => variant.productId,
    );
    // подписи размеров зависят от категории: «16.5» у колец, «16 см» у браслетов
    const categorySlugs = new Map(
      this.categories.listAll().map((category) => [category.id, category.slug]),
    );
    return products.map((product) =>
      ProductMapper.toCardDto(
        product,
        imagesByProduct.get(product.id) ?? [],
        variantsByProduct.get(product.id) ?? [],
        categorySlugs.get(product.categoryId) ?? null,
      ),
    );
  }
}
