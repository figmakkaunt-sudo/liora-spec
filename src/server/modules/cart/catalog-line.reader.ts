import 'server-only';

import type { Product, ProductImage, ProductVariant } from '@/server/modules/catalog/catalog.types';
import type { ICategoryRepository } from '@/server/modules/catalog/category.repository';
import type { IProductImageRepository } from '@/server/modules/catalog/product-image.repository';
import type { IProductVariantRepository } from '@/server/modules/catalog/product-variant.repository';
import type { IProductRepository } from '@/server/modules/catalog/product.repository';
import type { CartLineRef } from '@/shared/schemas/cart';

/** Позиция корзины, сверенная с каталогом. */
export type ResolvedLine =
  | {
      status: 'available';
      product: Product;
      variant: ProductVariant;
      /** Основное фото (наименьший sort_order) */
      image: ProductImage | null;
      categorySlug: string | null;
    }
  /** Товар снят с продажи (или его категория), удалён, либо вариант чужой */
  | { status: 'unavailable' };

// Узкие интерфейсы чтения (TECH.md §8.2)
type ProductReader = Pick<IProductRepository, 'findActiveByIds'>;
type VariantReader = Pick<IProductVariantRepository, 'findByIds'>;
type ImageReader = Pick<IProductImageRepository, 'listByProducts'>;
type CategoryReader = Pick<ICategoryRepository, 'listActive'>;

/**
 * Сверка позиций корзины с каталогом — общая для актуализации корзины и создания заказа:
 * товар, вариант, фото и категория загружаются пачкой, по запросу на таблицу.
 */
export class CatalogLineReader {
  constructor(
    private readonly products: ProductReader,
    private readonly variants: VariantReader,
    private readonly images: ImageReader,
    private readonly categories: CategoryReader,
  ) {}

  /** Результат — в порядке входных позиций. */
  resolve(lines: readonly CartLineRef[]): ResolvedLine[] {
    if (lines.length === 0) return [];
    const variants = new Map(
      this.variants
        .findByIds(lines.map((line) => line.variantId))
        .map((variant) => [variant.id, variant]),
    );
    const productIds = [...new Set(lines.map((line) => line.productId))];
    const products = new Map(
      this.products.findActiveByIds(productIds).map((product) => [product.id, product]),
    );
    const mainImages = firstImageByProduct(this.images.listByProducts(productIds));
    const categorySlugs = new Map(
      this.categories.listActive().map((category) => [category.id, category.slug]),
    );

    return lines.map((line): ResolvedLine => {
      const variant = variants.get(line.variantId);
      const product = products.get(line.productId);
      if (!variant || !product || variant.productId !== product.id) {
        return { status: 'unavailable' };
      }
      return {
        status: 'available',
        product,
        variant,
        image: mainImages.get(product.id) ?? null,
        categorySlug: categorySlugs.get(product.categoryId) ?? null,
      };
    });
  }
}

function firstImageByProduct(images: readonly ProductImage[]): Map<number, ProductImage> {
  const result = new Map<number, ProductImage>();
  for (const image of images) {
    const current = result.get(image.productId);
    if (!current || image.sortOrder < current.sortOrder) result.set(image.productId, image);
  }
  return result;
}
