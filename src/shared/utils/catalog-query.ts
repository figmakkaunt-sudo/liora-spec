import type { CatalogSort, MetalCode } from '@/shared/constants/catalog';

/*
 * Параметры выдачи каталога без Zod: этот модуль импортируют клиентские фильтры и сортировка.
 * Разбор из URL (Zod) — в schemas/catalog-query.ts, только на сервере.
 */

/** Цены priceMin/priceMax — в рублях; в копейки переводит серверный маппер параметров. */
export type CatalogQuery = {
  collection: string[];
  metal: MetalCode[];
  size: number[];
  priceMin: number | undefined;
  priceMax: number | undefined;
  sort: CatalogSort;
  page: number;
};

export const DEFAULT_CATALOG_QUERY: CatalogQuery = {
  collection: [],
  metal: [],
  size: [],
  priceMin: undefined,
  priceMax: undefined,
  sort: 'default',
  page: 1,
};

/** Обратно в строку URL; значения по умолчанию опускаются. */
export function serializeCatalogQuery(query: CatalogQuery): string {
  const params = new URLSearchParams();
  if (query.collection.length > 0) params.set('collection', query.collection.join(','));
  if (query.metal.length > 0) params.set('metal', query.metal.join(','));
  if (query.size.length > 0) params.set('size', query.size.join(','));
  if (query.priceMin !== undefined) params.set('priceMin', String(query.priceMin));
  if (query.priceMax !== undefined) params.set('priceMax', String(query.priceMax));
  if (query.sort !== 'default') params.set('sort', query.sort);
  if (query.page > 1) params.set('page', String(query.page));
  // запятые в списках читаемее без кодирования: ?metal=gold,silver
  return params.toString().replaceAll('%2C', ',');
}

/** Есть ли фильтры, которые сбрасывает «Сбросить фильтры» (сортировка и страница — не фильтры). */
export function hasActiveFilters(query: CatalogQuery): boolean {
  return (
    query.collection.length > 0 ||
    query.metal.length > 0 ||
    query.size.length > 0 ||
    query.priceMin !== undefined ||
    query.priceMax !== undefined
  );
}
