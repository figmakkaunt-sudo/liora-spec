import { z } from 'zod';

import { CATALOG_SORTS, METAL_CODES } from '@/shared/constants/catalog';
import type { CatalogQuery } from '@/shared/utils/catalog-query';

const MAX_LIST_ITEMS = 20;
const MAX_PAGE = 1000;
const MAX_PRICE_RUB = 10_000_000;

type SearchParamValue = string | string[] | undefined;

function firstValue(raw: unknown): string | undefined {
  const value: unknown = Array.isArray(raw) ? raw[0] : raw;
  return typeof value === 'string' ? value : undefined;
}

/** «a,b» и повторяющиеся ключи → список; невалидные элементы отбрасываются по одному. */
function parseList<T>(raw: unknown, item: z.ZodType<T>): T[] {
  const parts = (Array.isArray(raw) ? raw : [raw])
    .flatMap((value: unknown) => (typeof value === 'string' ? value.split(',') : []))
    .map((part) => part.trim())
    .filter(Boolean);
  const result: T[] = [];
  for (const part of parts) {
    const parsed = item.safeParse(part);
    if (parsed.success && !result.includes(parsed.data)) result.push(parsed.data);
  }
  return result.slice(0, MAX_LIST_ITEMS);
}

/** Целое число рублей ≥ 0 или undefined — для пустых и мусорных значений. */
function parseRubles(raw: unknown): number | undefined {
  const value = firstValue(raw)?.trim();
  if (!value) return undefined;
  const number = Number(value);
  return Number.isInteger(number) && number >= 0 && number <= MAX_PRICE_RUB ? number : undefined;
}

const collectionSlug = z.string().regex(/^[a-z0-9-]{1,60}$/);
const metalCode = z.enum(METAL_CODES);
const sizeValue = z.coerce.number().positive().max(100);

/**
 * Параметры каталога из URL (TECH.md §4.3.4). Никогда не бросает: невалидное или отсутствующее
 * значение заменяется значением по умолчанию, а не роняет страницу.
 * Разбор — одним преобразованием всей записи: в Zod 4 отсутствующий ключ с z.unknown()
 * не проходит через transform поля.
 */
export const catalogQuerySchema = z
  .record(z.string(), z.unknown())
  .transform((raw): CatalogQuery => {
    const sortValue = firstValue(raw.sort);
    const page = Number(firstValue(raw.page));
    let priceMin = parseRubles(raw.priceMin);
    let priceMax = parseRubles(raw.priceMax);
    // перепутанные границы цены не обнуляют выдачу, а меняются местами
    if (priceMin !== undefined && priceMax !== undefined && priceMin > priceMax) {
      [priceMin, priceMax] = [priceMax, priceMin];
    }
    return {
      collection: parseList(raw.collection, collectionSlug),
      metal: parseList(raw.metal, metalCode),
      size: parseList(raw.size, sizeValue),
      priceMin,
      priceMax,
      sort: CATALOG_SORTS.find((sort) => sort === sortValue) ?? 'default',
      page: Number.isInteger(page) && page >= 1 && page <= MAX_PAGE ? page : 1,
    };
  });

export function parseCatalogQuery(
  searchParams: Readonly<Record<string, SearchParamValue>>,
): CatalogQuery {
  // searchParams в Next — прокси, который z.record отвергает («expected record, received object»);
  // копия в обычный объект разбирается штатно
  return catalogQuerySchema.parse(Object.fromEntries(Object.entries(searchParams)));
}
