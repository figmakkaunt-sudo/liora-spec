import 'server-only';

import {
  likePattern,
  phoneDigitsSql,
  searchPhoneDigits,
  type BuiltQuery,
  type SqlParam,
} from '@/server/db/sql-search';
import type { AdminUsersQuery } from '@/shared/schemas/admin-users-query';

export type AdminUserFilter = Omit<AdminUsersQuery, 'page'>;

/** Пользователь + число его заказов (TECH.md §4.11.4: колонка «количество заказов») */
const ADMIN_SELECT = `SELECT u.*,
  (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS orders_count
FROM users u`;

const FULL_NAME = `u.first_name || ' ' || COALESCE(u.last_name, '')`;
const REVERSED_NAME = `COALESCE(u.last_name, '') || ' ' || u.first_name`;

/**
 * SQL списка пользователей: поиск по имени («Анна Смирнова» и «Смирнова Анна»), email
 * и цифрам телефона без учёта регистра; фильтры роли и статуса. Новые — первыми.
 */
export function buildAdminUserQuery(
  filter: AdminUserFilter,
  page?: { limit: number; offset: number },
): BuiltQuery {
  const conditions: string[] = [];
  const params: SqlParam[] = [];
  if (filter.q) {
    const pattern = likePattern(filter.q);
    const search = [FULL_NAME, REVERSED_NAME, 'u.email'].map(
      (column) => `casefold(${column}) LIKE ? ESCAPE '\\'`,
    );
    params.push(pattern, pattern, pattern);
    const digits = searchPhoneDigits(filter.q);
    if (digits) {
      search.push(`${phoneDigitsSql("COALESCE(u.phone, '')")} LIKE ?`);
      params.push(`%${digits}%`);
    }
    conditions.push(`(${search.join(' OR ')})`);
  }
  if (filter.role) {
    conditions.push('u.role = ?');
    params.push(filter.role);
  }
  if (filter.status) {
    conditions.push('u.status = ?');
    params.push(filter.status);
  }
  const where = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';

  if (!page) return { sql: `SELECT COUNT(*) AS count FROM users u${where}`, params };
  return {
    sql: `${ADMIN_SELECT}${where} ORDER BY u.created_at DESC, u.id DESC LIMIT ? OFFSET ?`,
    params: [...params, page.limit, page.offset],
  };
}
