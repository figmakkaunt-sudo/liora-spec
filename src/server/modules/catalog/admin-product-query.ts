import 'server-only';

import { likePattern, type BuiltQuery, type SqlParam } from '@/server/db/sql-search';
import type { AdminProductsQuery } from '@/shared/schemas/admin-products-query';

export type AdminProductFilter = Omit<AdminProductsQuery, 'page'>;

/** Строка списка админки: товар + категория, сумма остатков и миниатюра основного фото. */
const ADMIN_SELECT = `SELECT p.*, c.name AS category_name,
  COALESCE((SELECT SUM(v.stock) FROM product_variants v WHERE v.product_id = p.id), 0) AS total_stock,
  (SELECT i.thumb_path FROM product_images i WHERE i.product_id = p.id
    ORDER BY i.sort_order, i.id LIMIT 1) AS thumb_path
FROM products p JOIN categories c ON c.id = p.category_id`;

/**
 * SQL списка товаров админки (TECH.md §4.11.1): все товары, включая неактивные; поиск по названию
 * и артикулу без учёта регистра (casefold), фильтры — плейсхолдерами. Свежие изменения — первыми.
 */
export function buildAdminProductQuery(
  filter: AdminProductFilter,
  page?: { limit: number; offset: number },
): BuiltQuery {
  const conditions: string[] = [];
  const params: SqlParam[] = [];
  if (filter.q) {
    const pattern = likePattern(filter.q);
    conditions.push(`(casefold(p.name) LIKE ? ESCAPE '\\' OR casefold(p.sku) LIKE ? ESCAPE '\\')`);
    params.push(pattern, pattern);
  }
  if (filter.categoryId !== null) {
    conditions.push('p.category_id = ?');
    params.push(filter.categoryId);
  }
  if (filter.collectionId !== null) {
    conditions.push('p.collection_id = ?');
    params.push(filter.collectionId);
  }
  if (filter.activity !== 'all')
    conditions.push(`p.is_active = ${filter.activity === 'active' ? '1' : '0'}`);
  const where = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';

  if (!page) {
    return { sql: `SELECT COUNT(*) AS count FROM products p${where}`, params };
  }
  return {
    sql: `${ADMIN_SELECT}${where} ORDER BY p.updated_at DESC, p.id DESC LIMIT ? OFFSET ?`,
    params: [...params, page.limit, page.offset],
  };
}
