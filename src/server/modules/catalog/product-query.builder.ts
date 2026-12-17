import 'server-only';

import { likePattern, type BuiltQuery, type SqlParam } from '@/server/db/sql-search';
import { sqlPlaceholders } from '@/server/db/sql-values';
import type { CatalogSort } from '@/shared/constants/catalog';

/** Область выдачи: что показывает страница (категория, новинки, поиск) — без фильтров пользователя. */
export type CatalogScope = {
  categoryId?: number;
  onlyNew?: boolean;
  search?: string;
};

/** Область + фильтры пользователя; цены — в копейках. */
export type CatalogFilter = CatalogScope & {
  collectionIds?: readonly number[];
  metalIds?: readonly number[];
  sizes?: readonly number[];
  priceMin?: number;
  priceMax?: number;
};

// Белый список сортировок (TECH.md §4.3.4); id — для стабильного порядка при равенстве
const ORDER_BY: Readonly<Record<CatalogSort, string>> = {
  default: 'p.popularity DESC, p.id DESC',
  new: 'p.created_at DESC, p.id DESC',
  popular: 'p.popularity DESC, p.id DESC',
  price_asc: 'p.price ASC, p.id ASC',
  price_desc: 'p.price DESC, p.id DESC',
};

/** Общие фрагменты SQL витрины: товар с категорией и условие «активен и в активной категории». */
export const CATALOG_FROM = 'FROM products p JOIN categories c ON c.id = p.category_id';
export const ACTIVE_PRODUCT = 'p.is_active = 1 AND c.is_active = 1';

/**
 * Собирает SQL выдачи каталога. Только активные товары активных категорий;
 * значения — плейсхолдерами, сортировка — из белого списка.
 */
export class ProductQueryBuilder {
  private readonly conditions: string[] = [ACTIVE_PRODUCT];
  private readonly params: SqlParam[] = [];

  static fromFilter(filter: CatalogFilter): ProductQueryBuilder {
    const builder = new ProductQueryBuilder();
    if (filter.categoryId !== undefined) builder.where('p.category_id = ?', filter.categoryId);
    if (filter.onlyNew) builder.where('p.is_new = 1');
    if (filter.search) {
      const pattern = likePattern(filter.search);
      builder.where(
        `(casefold(p.name) LIKE ? ESCAPE '\\' OR casefold(p.sku) LIKE ? ESCAPE '\\'
          OR casefold(COALESCE(p.insert_name, '')) LIKE ? ESCAPE '\\')`,
        pattern,
        pattern,
        pattern,
      );
    }
    if (filter.collectionIds?.length) {
      builder.where(
        `p.collection_id IN (${sqlPlaceholders(filter.collectionIds)})`,
        ...filter.collectionIds,
      );
    }
    if (filter.metalIds?.length) {
      builder.where(`p.metal_id IN (${sqlPlaceholders(filter.metalIds)})`, ...filter.metalIds);
    }
    if (filter.sizes?.length) {
      // товар подходит, если нужный размер есть в наличии (TECH.md §4.3.4)
      builder.where(
        `EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.stock > 0
                 AND v.size IN (${sqlPlaceholders(filter.sizes)}))`,
        ...filter.sizes,
      );
    }
    if (filter.priceMin !== undefined) builder.where('p.price >= ?', filter.priceMin);
    if (filter.priceMax !== undefined) builder.where('p.price <= ?', filter.priceMax);
    return builder;
  }

  buildPage(sort: CatalogSort, limit: number, offset: number): BuiltQuery {
    // неизвестная сортировка (в обход схемы) — по умолчанию, а не в SQL
    const orderBy = Object.hasOwn(ORDER_BY, sort) ? ORDER_BY[sort] : ORDER_BY.default;
    return {
      sql: `SELECT p.* ${CATALOG_FROM} WHERE ${this.whereClause()} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
      params: [...this.params, limit, offset],
    };
  }

  buildCount(): BuiltQuery {
    return {
      sql: `SELECT COUNT(*) AS count ${CATALOG_FROM} WHERE ${this.whereClause()}`,
      params: [...this.params],
    };
  }

  buildPriceRange(): BuiltQuery {
    return {
      sql: `SELECT MIN(p.price) AS min, MAX(p.price) AS max ${CATALOG_FROM} WHERE ${this.whereClause()}`,
      params: [...this.params],
    };
  }

  buildSizes(): BuiltQuery {
    return {
      sql: `SELECT DISTINCT v.size AS size ${CATALOG_FROM} JOIN product_variants v ON v.product_id = p.id
            WHERE ${this.whereClause()} AND v.size IS NOT NULL ORDER BY v.size`,
      params: [...this.params],
    };
  }

  buildMetalIds(): BuiltQuery {
    return {
      sql: `SELECT DISTINCT p.metal_id AS metal_id ${CATALOG_FROM}
            WHERE ${this.whereClause()} AND p.metal_id IS NOT NULL`,
      params: [...this.params],
    };
  }

  private where(condition: string, ...params: SqlParam[]): void {
    this.conditions.push(condition);
    this.params.push(...params);
  }

  private whereClause(): string {
    return this.conditions.join(' AND ');
  }
}
