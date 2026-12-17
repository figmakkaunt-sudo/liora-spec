import 'server-only';

import { casefold } from '@/server/db/connection';
import { phoneDigits } from '@/shared/utils/phone';

/*
 * Общее для динамических запросов списков (каталог, админка): условия собираются только
 * из кода, значения пользователя — параметрами (TECH.md §5.3.1, §9.5).
 */

export type SqlParam = string | number;
export type BuiltQuery = { sql: string; params: SqlParam[] };

/** «50%_off» → «%50\%\_off%»: спецсимволы LIKE из ввода пользователя экранируются. */
export function likePattern(text: string): string {
  return `%${casefold(text).replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

/** Телефон в БД — «+7 (900) 123-45-67»; для поиска сравниваются только цифры колонки */
export function phoneDigitsSql(column: string): string {
  return `replace(replace(replace(replace(replace(${column}, '+', ''), ' ', ''), '(', ''), ')', ''), '-', '')`;
}

/**
 * Цифры номера для поиска по телефону — только если запрос похож на телефон («900 123»,
 * «+7 (900)», «89001234567») и в нём хотя бы 3 цифры; код страны отбрасывается.
 */
export function searchPhoneDigits(query: string): string | null {
  if (!/^[\d\s()+-]+$/.test(query)) return null;
  const digits = phoneDigits(query);
  return digits.length >= 3 ? digits : null;
}
