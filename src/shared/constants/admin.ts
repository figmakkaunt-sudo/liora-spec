import type { MetalCode, Purity } from '@/shared/constants/catalog';

/** Админка каталога (TECH.md §4.11): пагинация, лимиты формы товара и загрузки фото. */

export const ADMIN_PAGE_SIZE = 20;

export const MAX_PRODUCT_IMAGES = 10;
export const MAX_PRODUCT_VARIANTS = 30;

/** Фото — JPEG, PNG или WebP до 10 МБ (TECH.md §5.3.8); формат проверяется по содержимому */
export const IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp';
export const ADMIN_UPLOAD_PATH = '/api/admin/uploads';

/** Пробы по металлу (TECH.md §2.2): золото 585/750, серебро 925, платина 950 */
export const PURITIES_BY_METAL: Readonly<Record<MetalCode, readonly Purity[]>> = {
  gold: [585, 750],
  silver: [925],
  platinum: [950],
};

/** Категория без металла (сертификаты) — решение заказчика к §6.3 */
export const METAL_OPTIONAL_CATEGORY = 'certificates';

export const PRODUCT_ACTIVITY_FILTERS = ['all', 'active', 'inactive'] as const;
export type ProductActivityFilter = (typeof PRODUCT_ACTIVITY_FILTERS)[number];
