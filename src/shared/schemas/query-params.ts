/*
 * Разбор параметров URL списков админки (?q=…&page=…): невалидное значение не роняет страницу,
 * а заменяется умолчанием (как в каталоге, TECH.md §4.3.4). Общие для товаров, заказов
 * и пользователей.
 */

export const ADMIN_SEARCH_MAX_LENGTH = 100;
export const ADMIN_MAX_PAGE = 10_000;

/** Первое значение параметра (?a=1&a=2 → «1»), без пробелов по краям; не строка — ''. */
export function firstValue(raw: unknown): string {
  const value: unknown = Array.isArray(raw) ? raw[0] : raw;
  return typeof value === 'string' ? value.trim() : '';
}

export function searchText(raw: unknown): string {
  return firstValue(raw).slice(0, ADMIN_SEARCH_MAX_LENGTH);
}

export function positiveInt(raw: unknown, max = Number.MAX_SAFE_INTEGER): number | null {
  const value = firstValue(raw);
  if (!/^\d{1,9}$/.test(value)) return null;
  const number = Number(value);
  return number >= 1 && number <= max ? number : null;
}

export function pageNumber(raw: unknown): number {
  return positiveInt(raw, ADMIN_MAX_PAGE) ?? 1;
}

/** Значение из перечисления или null. */
export function enumValue<const T extends string>(raw: unknown, allowed: readonly T[]): T | null {
  const value = firstValue(raw);
  return allowed.find((item) => item === value) ?? null;
}

/** Дата «YYYY-MM-DD» (как отдаёт input type=date); несуществующая (2026-02-30) — null. */
export function isoDate(raw: unknown): string | null {
  const value = firstValue(raw);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  const valid =
    year >= 2000 &&
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
  return valid ? value : null;
}
