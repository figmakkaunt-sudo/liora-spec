import 'server-only';

import {
  fromSqlBool,
  fromSqlDateTime,
  toEnumValue,
  toSqlBool,
  toSqlDateTime,
} from '@/server/db/sql-values';
import type {
  Category,
  Collection,
  Metal,
  NewProduct,
  NewProductImage,
  NewProductVariant,
  Product,
  ProductImage,
  ProductImageRow,
  ProductRow,
  ProductUpdate,
  ProductVariant,
  ProductVariantRow,
} from '@/server/modules/catalog/catalog.types';
import { METAL_COLORS, PURITIES } from '@/shared/constants/catalog';
import { materialLabel, sizeLabel, sizeTitle } from '@/shared/constants/labels';
import type {
  ProductCardDto,
  ProductDetailsDto,
  ProductImageDto,
  ProductSizeDto,
} from '@/shared/dto/catalog.dto';

export type ProductRelations = {
  category: Category;
  collection: Collection | null;
  metal: Metal | null;
  images: readonly ProductImage[];
  variants: readonly ProductVariant[];
};

export type ProductInsertRow = Omit<ProductRow, 'id' | 'created_at' | 'updated_at'> & {
  /** null — подставится datetime('now') */
  created_at: string | null;
};

export type ProductUpdateRow = Omit<ProductInsertRow, 'popularity' | 'created_at'>;
export type ProductImageInsertRow = Omit<ProductImageRow, 'id'>;
export type ProductVariantInsertRow = Omit<ProductVariantRow, 'id'>;

export const ProductMapper = {
  toEntity(row: ProductRow): Product {
    return {
      id: row.id,
      sku: row.sku,
      slug: row.slug,
      name: row.name,
      description: row.description,
      careText: row.care_text,
      categoryId: row.category_id,
      collectionId: row.collection_id,
      metalId: row.metal_id,
      metalColor:
        row.metal_color === null
          ? null
          : toEnumValue(row.metal_color, METAL_COLORS, 'products.metal_color'),
      purity: row.purity === null ? null : toEnumValue(row.purity, PURITIES, 'products.purity'),
      insertName: row.insert_name,
      weightG: row.weight_g,
      widthMm: row.width_mm,
      price: row.price,
      oldPrice: row.old_price,
      isNew: fromSqlBool(row.is_new),
      isActive: fromSqlBool(row.is_active),
      popularity: row.popularity,
      createdAt: fromSqlDateTime(row.created_at),
      updatedAt: fromSqlDateTime(row.updated_at),
    };
  },

  toUpdateRow(data: ProductUpdate): ProductUpdateRow {
    const {
      popularity: _popularity,
      created_at: _createdAt,
      ...row
    } = ProductMapper.toInsertRow({
      ...data,
      popularity: 0,
    });
    return row;
  },

  toInsertRow(data: NewProduct): ProductInsertRow {
    return {
      sku: data.sku,
      slug: data.slug,
      name: data.name,
      description: data.description,
      care_text: data.careText,
      category_id: data.categoryId,
      collection_id: data.collectionId,
      metal_id: data.metalId,
      metal_color: data.metalColor,
      purity: data.purity,
      insert_name: data.insertName,
      weight_g: data.weightG,
      width_mm: data.widthMm,
      price: data.price,
      old_price: data.oldPrice,
      is_new: toSqlBool(data.isNew),
      is_active: toSqlBool(data.isActive),
      popularity: data.popularity,
      created_at: data.createdAt ? toSqlDateTime(data.createdAt) : null,
    };
  },

  /**
   * Карточка для сетки товаров. Фото берутся по sort_order: первое — основное,
   * второе — для смены при наведении. Варианты нужны кнопке «в корзину».
   */
  toCardDto(
    product: Product,
    images: readonly ProductImage[],
    variants: readonly ProductVariant[],
    categorySlug: string | null,
  ): ProductCardDto {
    const [first, second] = [...images].sort((a, b) => a.sortOrder - b.sortOrder);
    return {
      id: product.id,
      slug: product.slug,
      sku: product.sku,
      name: product.name,
      price: product.price,
      oldPrice: product.oldPrice,
      isNew: product.isNew,
      hasSizes: variants.some((variant) => variant.size !== null),
      variants: variants.map((variant) => ProductVariantMapper.toSizeDto(variant, categorySlug)),
      image: first ? ProductImageMapper.toDto(first, product.name) : null,
      hoverImage: second ? ProductImageMapper.toDto(second, product.name) : null,
    };
  },

  /** Карточка товара (страница): характеристики, фото, размеры с подписями категории. */
  toDetailsDto(product: Product, relations: ProductRelations): ProductDetailsDto {
    const { category, collection, metal } = relations;
    const images = [...relations.images].sort((a, b) => a.sortOrder - b.sortOrder);
    return {
      id: product.id,
      slug: product.slug,
      sku: product.sku,
      name: product.name,
      description: product.description,
      careText: product.careText,
      price: product.price,
      oldPrice: product.oldPrice,
      isNew: product.isNew,
      category: { slug: category.slug, name: category.name },
      collection: collection ? { slug: collection.slug, name: collection.name } : null,
      material: materialLabel(metal?.code ?? null, product.metalColor, product.purity),
      insertName: product.insertName,
      weightG: product.weightG,
      widthMm: product.widthMm,
      images: images.map((image) => ProductImageMapper.toDto(image, product.name)),
      hasSizes: relations.variants.some((variant) => variant.size !== null),
      sizeTitle: sizeTitle(category.slug),
      variants: relations.variants.map((variant) =>
        ProductVariantMapper.toSizeDto(variant, category.slug),
      ),
    };
  },
} as const;

export const ProductImageMapper = {
  toEntity(row: ProductImageRow): ProductImage {
    return {
      id: row.id,
      productId: row.product_id,
      path: row.path,
      thumbPath: row.thumb_path,
      alt: row.alt,
      width: row.width,
      height: row.height,
      sortOrder: row.sort_order,
    };
  },

  toInsertRow(data: NewProductImage): ProductImageInsertRow {
    return {
      product_id: data.productId,
      path: data.path,
      thumb_path: data.thumbPath,
      alt: data.alt,
      width: data.width,
      height: data.height,
      sort_order: data.sortOrder,
    };
  },

  /** alt обязателен в UI: если не задан — название товара. */
  toDto(image: ProductImage, fallbackAlt: string): ProductImageDto {
    return {
      src: image.path,
      thumbSrc: image.thumbPath,
      alt: image.alt ?? fallbackAlt,
      width: image.width,
      height: image.height,
    };
  },
} as const;

export const ProductVariantMapper = {
  toEntity(row: ProductVariantRow): ProductVariant {
    return { id: row.id, productId: row.product_id, size: row.size, stock: row.stock };
  },

  toInsertRow(data: NewProductVariant): ProductVariantInsertRow {
    return { product_id: data.productId, size: data.size, stock: data.stock };
  },

  /** Размер с подписью категории («16.5», «16 см»); у варианта без размера подпись пустая. */
  toSizeDto(variant: ProductVariant, categorySlug: string | null): ProductSizeDto {
    return {
      variantId: variant.id,
      size: variant.size,
      label: variant.size === null ? '' : sizeLabel(categorySlug, variant.size),
      stock: variant.stock,
    };
  },
} as const;
