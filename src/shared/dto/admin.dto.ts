import type { MetalCode } from '@/shared/constants/catalog';
import type { ProductFormInput } from '@/shared/schemas/product-form';

/** DTO админки каталога: деньги — копейки, даты — ISO-строки. */

export type AdminProductListItemDto = {
  id: number;
  name: string;
  sku: string;
  slug: string;
  categoryName: string;
  price: number;
  oldPrice: number | null;
  /** Сумма остатков всех вариантов */
  totalStock: number;
  isNew: boolean;
  isActive: boolean;
  /** Миниатюра основного фото */
  thumbSrc: string | null;
  updatedAt: string;
};

export type AdminProductEditDto = {
  id: number;
  slug: string;
  isActive: boolean;
  /** Товар есть в заказах — удалить навсегда нельзя */
  inOrders: boolean;
  values: ProductFormInput;
  /** Миниатюры сохранённых фото по id — превью в форме (в значения формы не входят) */
  previews: Record<number, string>;
};

/** Справочники формы товара */
export type AdminProductOptionsDto = {
  categories: { id: number; name: string; slug: string; hasSizes: boolean }[];
  collections: { id: number; name: string }[];
  metals: { code: MetalCode; name: string }[];
};

/** Загруженное, но ещё не привязанное фото (POST /api/admin/uploads) */
export type StagedImageDto = {
  uploadId: string;
  src: string;
  thumbSrc: string;
  width: number;
  height: number;
};

export type AdminCategoryDto = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  hasSizes: boolean;
  isActive: boolean;
  productCount: number;
};

export type AdminCollectionDto = Omit<AdminCategoryDto, 'imageUrl' | 'hasSizes'>;

/** Плитки главной админки */
export type AdminOverviewDto = {
  newOrders: number;
  products: number;
  activeProducts: number;
  customers: number;
};
