import { serializeCatalogQuery, type CatalogQuery } from '@/shared/utils/catalog-query';

/**
 * Адрес выдачи каталога: путь + параметры фильтров. extra — параметры, не относящиеся
 * к фильтрам, но обязательные для страницы (например, q на странице поиска); идут первыми.
 */
export function buildCatalogHref(
  basePath: string,
  query: CatalogQuery,
  extra: Readonly<Record<string, string>> = {},
): string {
  const prefix = new URLSearchParams(extra).toString();
  const filters = serializeCatalogQuery(query);
  const search = [prefix, filters].filter(Boolean).join('&');
  return search ? `${basePath}?${search}` : basePath;
}

/** Те же параметры объектом — для компонента пагинации. */
export function catalogSearchParams(
  query: CatalogQuery,
  extra: Readonly<Record<string, string>> = {},
): Record<string, string> {
  return { ...extra, ...Object.fromEntries(new URLSearchParams(serializeCatalogQuery(query))) };
}
