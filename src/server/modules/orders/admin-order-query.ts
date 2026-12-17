import 'server-only';

import { DAY_MS } from '@/server/core/clock';
import {
  likePattern,
  phoneDigitsSql,
  searchPhoneDigits,
  type BuiltQuery,
  type SqlParam,
} from '@/server/db/sql-search';
import { toSqlDateTime } from '@/server/db/sql-values';
import type { AdminOrdersQuery } from '@/shared/schemas/admin-orders-query';

export type AdminOrderFilter = Omit<AdminOrdersQuery, 'page'>;

/** Начало дня по Москве (UTC+3, без перехода на летнее время с 2014 г.) */
function moscowDayStart(date: string): Date {
  return new Date(`${date}T00:00:00+03:00`);
}

/**
 * SQL списка заказов админки (TECH.md §4.11.3): поиск по номеру, email (без учёта регистра)
 * и цифрам телефона, фильтры статуса, способа и статуса оплаты, период по дате заказа
 * (дни — по Москве, границы включительно). Значения — плейсхолдерами, свежие — первыми.
 */
export function buildAdminOrderQuery(
  filter: AdminOrderFilter,
  page?: { limit: number; offset: number },
): BuiltQuery {
  const conditions: string[] = [];
  const params: SqlParam[] = [];
  if (filter.q) {
    const pattern = likePattern(filter.q);
    const search = [
      `casefold(o.number) LIKE ? ESCAPE '\\'`,
      `casefold(o.customer_email) LIKE ? ESCAPE '\\'`,
    ];
    params.push(pattern, pattern);
    const digits = searchPhoneDigits(filter.q);
    if (digits) {
      search.push(`${phoneDigitsSql('o.customer_phone')} LIKE ?`);
      params.push(`%${digits}%`);
    }
    conditions.push(`(${search.join(' OR ')})`);
  }
  if (filter.status) {
    conditions.push('o.status = ?');
    params.push(filter.status);
  }
  if (filter.paymentMethod) {
    conditions.push('o.payment_method = ?');
    params.push(filter.paymentMethod);
  }
  if (filter.paymentStatus) {
    conditions.push('o.payment_status = ?');
    params.push(filter.paymentStatus);
  }
  if (filter.from) {
    conditions.push('o.created_at >= ?');
    params.push(toSqlDateTime(moscowDayStart(filter.from)));
  }
  if (filter.to) {
    conditions.push('o.created_at < ?');
    params.push(toSqlDateTime(new Date(moscowDayStart(filter.to).getTime() + DAY_MS)));
  }
  const where = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';

  if (!page) return { sql: `SELECT COUNT(*) AS count FROM orders o${where}`, params };
  return {
    sql: `SELECT o.* FROM orders o${where} ORDER BY o.created_at DESC, o.id DESC LIMIT ? OFFSET ?`,
    params: [...params, page.limit, page.offset],
  };
}
