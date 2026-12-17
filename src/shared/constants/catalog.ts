/** Справочники каталога (TECH.md §2.2). Те же значения — в CHECK-ограничениях 001_init.sql. */

export const METAL_CODES = ['gold', 'silver', 'platinum'] as const;
export type MetalCode = (typeof METAL_CODES)[number];

export const METAL_COLORS = ['yellow', 'white', 'rose'] as const;
export type MetalColor = (typeof METAL_COLORS)[number];

export const PURITIES = [585, 750, 925, 950] as const;
export type Purity = (typeof PURITIES)[number];

export const RING_SIZES = [15, 15.5, 16, 16.5, 17, 17.5, 18, 18.5, 19] as const;

/** Размеры браслетов, см */
export const BRACELET_SIZES = [16, 17, 18, 19, 20] as const;

/** Сколько карточек можно запросить за раз (избранное, недавно просмотренные). */
export const PRODUCT_IDS_LIMIT = 100;

/** Сортировки выдачи каталога (TECH.md §4.3.4) */
export const CATALOG_SORTS = ['default', 'new', 'popular', 'price_asc', 'price_desc'] as const;
export type CatalogSort = (typeof CATALOG_SORTS)[number];

/** Товаров на странице каталога */
export const CATALOG_PAGE_SIZE = 9;
