import 'server-only';

/** Преобразования значений SQLite ↔ домен; используются только мапперами. */

export type SqlBool = 0 | 1;

export function toSqlBool(value: boolean): SqlBool {
  return value ? 1 : 0;
}

export function fromSqlBool(value: number): boolean {
  return value === 1;
}

/**
 * Даты в БД — UTC в формате SQLite `datetime('now')`: «2026-10-13 18:05:00».
 * Один формат для значений по умолчанию и записанных из кода, иначе ломается сортировка строк.
 */
export function toSqlDateTime(date: Date): string {
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

export function fromSqlDateTime(value: string): Date {
  const iso = value.includes('T') ? value : `${value.replace(' ', 'T')}Z`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) throw new Error(`Некорректная дата в БД: «${value}»`);
  return date;
}

/** Проверяет, что значение из БД входит в перечисление (на случай рассинхрона CHECK и констант). */
export function toEnumValue<const T extends string | number>(
  value: string | number,
  allowed: readonly T[],
  field: string,
): T {
  const match = allowed.find((item) => item === value);
  if (match === undefined) throw new Error(`Недопустимое значение ${field}: «${String(value)}»`);
  return match;
}

/** «?, ?, ?» для IN (…): значения передаются параметрами, в SQL — только плейсхолдеры. */
export function sqlPlaceholders(values: readonly unknown[]): string {
  return values.map(() => '?').join(', ');
}
