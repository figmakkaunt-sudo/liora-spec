import 'server-only';

import type { MetalCode, MetalColor, Purity } from '@/shared/constants/catalog';

/*
 * Row — строка SQLite как есть (snake_case, 0/1, даты-строки).
 * Entity — доменное представление для сервисов (camelCase, boolean, Date, деньги в копейках).
 */

export type MetalRow = {
  id: number;
  code: string;
  name: string;
  sort_order: number;
};

export type Metal = {
  id: number;
  code: MetalCode;
  name: string;
  sortOrder: number;
};

export type NewMetal = Omit<Metal, 'id'>;

export type CategoryRow = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  image_path: string | null;
  has_sizes: number;
  sort_order: number;
  is_active: number;
  created_at: string;
  updated_at: string;
};

export type Category = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  imagePath: string | null;
  hasSizes: boolean;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type NewCategory = Omit<Category, 'id' | 'createdAt' | 'updatedAt'>;

export type CollectionRow = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  sort_order: number;
  is_active: number;
  created_at: string;
  updated_at: string;
};

export type Collection = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type NewCollection = Omit<Collection, 'id' | 'createdAt' | 'updatedAt'>;

export type ProductRow = {
  id: number;
  sku: string;
  slug: string;
  name: string;
  description: string | null;
  care_text: string | null;
  category_id: number;
  collection_id: number | null;
  metal_id: number | null;
  metal_color: string | null;
  purity: number | null;
  insert_name: string | null;
  weight_g: number | null;
  width_mm: number | null;
  price: number;
  old_price: number | null;
  is_new: number;
  is_active: number;
  popularity: number;
  created_at: string;
  updated_at: string;
};

export type Product = {
  id: number;
  sku: string;
  slug: string;
  name: string;
  description: string | null;
  careText: string | null;
  categoryId: number;
  collectionId: number | null;
  /** null — у товаров без металла (подарочные сертификаты) */
  metalId: number | null;
  metalColor: MetalColor | null;
  purity: Purity | null;
  insertName: string | null;
  weightG: number | null;
  widthMm: number | null;
  /** Копейки */
  price: number;
  /** Копейки; больше price */
  oldPrice: number | null;
  isNew: boolean;
  isActive: boolean;
  popularity: number;
  createdAt: Date;
  updatedAt: Date;
};

/** createdAt можно задать явно (сид разносит товары по датам), иначе — текущее время БД. */
export type NewProduct = Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & { createdAt?: Date };

/** Правка из админки: популярность и дата создания не меняются */
export type ProductUpdate = Omit<NewProduct, 'popularity' | 'createdAt'>;

/** Строка списка админки: товар + категория, сумма остатков, миниатюра */
export type AdminProductRow = ProductRow & {
  category_name: string;
  total_stock: number;
  thumb_path: string | null;
};

export type AdminProductEntry = Product & {
  categoryName: string;
  totalStock: number;
  thumbPath: string | null;
};

export type ProductImageRow = {
  id: number;
  product_id: number;
  path: string;
  thumb_path: string;
  alt: string | null;
  width: number | null;
  height: number | null;
  sort_order: number;
};

export type ProductImage = {
  id: number;
  productId: number;
  path: string;
  thumbPath: string;
  alt: string | null;
  width: number | null;
  height: number | null;
  sortOrder: number;
};

export type NewProductImage = Omit<ProductImage, 'id'>;

export type ProductVariantRow = {
  id: number;
  product_id: number;
  size: number | null;
  stock: number;
};

export type ProductVariant = {
  id: number;
  productId: number;
  /** null — товар без размера */
  size: number | null;
  stock: number;
};

export type NewProductVariant = Omit<ProductVariant, 'id'>;
