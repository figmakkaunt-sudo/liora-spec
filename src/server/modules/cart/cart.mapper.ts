import 'server-only';

import type { Product, ProductImage, ProductVariant } from '@/server/modules/catalog/catalog.types';
import { sizeLabel } from '@/shared/constants/labels';
import type { CartItemDataDto } from '@/shared/dto/cart.dto';

export const CartMapper = {
  /** Снимок позиции корзины: актуальные цена и остаток варианта, миниатюра основного фото. */
  toItemData(
    product: Product,
    variant: ProductVariant,
    image: ProductImage | null,
    categorySlug: string | null,
  ): CartItemDataDto {
    return {
      productId: product.id,
      variantId: variant.id,
      slug: product.slug,
      sku: product.sku,
      name: product.name,
      price: product.price,
      oldPrice: product.oldPrice,
      imageSrc: image?.thumbPath ?? null,
      sizeLabel: variant.size === null ? null : sizeLabel(categorySlug, variant.size),
      stock: variant.stock,
    };
  },
} as const;
