import 'server-only';

import type {
  AdminProductEntry,
  Category,
  Collection,
  Metal,
  Product,
  ProductImage,
  ProductVariant,
} from '@/server/modules/catalog/catalog.types';
import type {
  AdminCategoryDto,
  AdminCollectionDto,
  AdminProductEditDto,
  AdminProductListItemDto,
  AdminProductOptionsDto,
} from '@/shared/dto/admin.dto';
import { formatRublesInput } from '@/shared/pricing/money';

/** Число → значение поля ввода; null → пустое поле. */
function fieldValue(value: number | null): string {
  return value === null ? '' : String(value);
}

export const AdminProductMapper = {
  toListItemDto(entry: AdminProductEntry): AdminProductListItemDto {
    return {
      id: entry.id,
      name: entry.name,
      sku: entry.sku,
      slug: entry.slug,
      categoryName: entry.categoryName,
      price: entry.price,
      oldPrice: entry.oldPrice,
      totalStock: entry.totalStock,
      isNew: entry.isNew,
      isActive: entry.isActive,
      thumbSrc: entry.thumbPath,
      updatedAt: entry.updatedAt.toISOString(),
    };
  },

  /** Товар → значения формы: числа и деньги — строками, как в полях ввода. */
  toEditDto(
    product: Product,
    relations: {
      metal: Metal | null;
      variants: readonly ProductVariant[];
      images: readonly ProductImage[];
      inOrders: boolean;
    },
  ): AdminProductEditDto {
    const images = [...relations.images].sort((a, b) => a.sortOrder - b.sortOrder);
    return {
      id: product.id,
      slug: product.slug,
      isActive: product.isActive,
      inOrders: relations.inOrders,
      previews: Object.fromEntries(images.map((image) => [image.id, image.thumbPath])),
      values: {
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        categoryId: String(product.categoryId),
        collectionId: fieldValue(product.collectionId),
        description: product.description ?? '',
        careText: product.careText ?? '',
        metal: relations.metal?.code ?? '',
        metalColor: product.metalColor ?? '',
        purity: fieldValue(product.purity),
        insertName: product.insertName ?? '',
        weightG: fieldValue(product.weightG),
        widthMm: fieldValue(product.widthMm),
        price: formatRublesInput(product.price),
        oldPrice: product.oldPrice === null ? '' : formatRublesInput(product.oldPrice),
        isNew: product.isNew,
        isActive: product.isActive,
        variants: relations.variants.map((variant) => ({
          size: fieldValue(variant.size),
          stock: String(variant.stock),
        })),
        images: images.map((image) => ({ id: image.id, alt: image.alt ?? '' })),
      },
    };
  },

  toOptionsDto(
    categories: readonly Category[],
    collections: readonly Collection[],
    metals: readonly Metal[],
  ): AdminProductOptionsDto {
    return {
      categories: categories.map(({ id, name, slug, hasSizes }) => ({ id, name, slug, hasSizes })),
      collections: collections.map(({ id, name }) => ({ id, name })),
      metals: metals.map(({ code, name }) => ({ code, name })),
    };
  },

  toCategoryDto(category: Category, productCount: number): AdminCategoryDto {
    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      imageUrl: category.imagePath,
      hasSizes: category.hasSizes,
      isActive: category.isActive,
      productCount,
    };
  },

  toCollectionDto(collection: Collection, productCount: number): AdminCollectionDto {
    return {
      id: collection.id,
      name: collection.name,
      slug: collection.slug,
      description: collection.description,
      isActive: collection.isActive,
      productCount,
    };
  },
} as const;
