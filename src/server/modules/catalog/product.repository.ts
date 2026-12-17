import 'server-only';

import type { Database } from 'better-sqlite3';

import { BaseRepository } from '@/server/core/base.repository';
import type { BuiltQuery } from '@/server/db/sql-search';
import { sqlPlaceholders } from '@/server/db/sql-values';
import {
  buildAdminProductQuery,
  type AdminProductFilter,
} from '@/server/modules/catalog/admin-product-query';
import type {
  AdminProductEntry,
  AdminProductRow,
  NewProduct,
  Product,
  ProductRow,
  ProductUpdate,
} from '@/server/modules/catalog/catalog.types';
import {
  ProductMapper,
  type ProductInsertRow,
  type ProductUpdateRow,
} from '@/server/modules/catalog/product.mapper';
import {
  ACTIVE_PRODUCT,
  CATALOG_FROM,
  ProductQueryBuilder,
  type CatalogFilter,
  type CatalogScope,
} from '@/server/modules/catalog/product-query.builder';
import type { CatalogSort } from '@/shared/constants/catalog';

/** Данные для фильтров в пределах области выдачи; цены — копейки. */
export type CatalogFacets = {
  priceMin: number | null;
  priceMax: number | null;
  sizes: number[];
  metalIds: number[];
};

export interface IProductRepository {
  findById(id: number): Product | null;
  findBySku(sku: string): Product | null;
  findBySlug(slug: string): Product | null;
  /** Только активный товар активной категории — для витрины */
  findActiveBySlug(slug: string): Product | null;
  /** Активные товары активных категорий из списка id, порядок не гарантирован */
  findActiveByIds(ids: readonly number[]): Product[];
  findCatalogPage(
    filter: CatalogFilter,
    sort: CatalogSort,
    limit: number,
    offset: number,
  ): Product[];
  countCatalog(filter: CatalogFilter): number;
  findFacets(scope: CatalogScope): CatalogFacets;
  listNew(limit: number): Product[];
  /** Все товары витрины (активные в активных категориях) — для sitemap.xml */
  listVisible(): Product[];
  /** Та же категория, сначала та же коллекция; без самого товара */
  listSimilar(product: Product, limit: number): Product[];
  /** Самый популярный активный товар каждой коллекции — обложки для /collections */
  listCollectionLeaders(): Product[];
  countActiveByCollection(): ReadonlyMap<number, number>;
  create(data: NewProduct): Product;
  update(id: number, data: ProductUpdate): Product;
  setActive(id: number, active: boolean): void;
  /** Жёсткое удаление: фото, варианты и избранное удаляются каскадом */
  delete(id: number): void;
  /** Список админки (все товары, включая неактивные) */
  findAdminPage(filter: AdminProductFilter, limit: number, offset: number): AdminProductEntry[];
  countAdmin(filter: AdminProductFilter): number;
  /** Число товаров по категориям и коллекциям — для админки (все товары) */
  countByCategory(): ReadonlyMap<number, number>;
  countByCollection(): ReadonlyMap<number, number>;
  /** Популярность растёт с каждой проданной штукой (сортировка «По популярности»); updated_at не меняется */
  incrementPopularity(productId: number, by: number): void;
}

function prepareStatements(db: Database) {
  return {
    findBySku: db.prepare<[string], ProductRow>('SELECT * FROM products WHERE sku = ?'),
    findBySlug: db.prepare<[string], ProductRow>('SELECT * FROM products WHERE slug = ?'),
    findActiveBySlug: db.prepare<[string], ProductRow>(
      `SELECT p.* ${CATALOG_FROM} WHERE ${ACTIVE_PRODUCT} AND p.slug = ?`,
    ),
    listVisible: db.prepare<[], ProductRow>(
      `SELECT p.* ${CATALOG_FROM} WHERE ${ACTIVE_PRODUCT} ORDER BY p.id`,
    ),
    listNew: db.prepare<[number], ProductRow>(
      `SELECT p.* ${CATALOG_FROM} WHERE ${ACTIVE_PRODUCT} AND p.is_new = 1
       ORDER BY p.created_at DESC, p.id DESC LIMIT ?`,
    ),
    listSimilar: db.prepare<[number, number, number | null, number], ProductRow>(
      `SELECT p.* ${CATALOG_FROM} WHERE ${ACTIVE_PRODUCT} AND p.category_id = ? AND p.id <> ?
       ORDER BY (p.collection_id IS ?) DESC, p.popularity DESC, p.id DESC LIMIT ?`,
    ),
    listCollectionLeaders: db.prepare<[], ProductRow>(
      `SELECT * FROM (
         SELECT p.*, ROW_NUMBER() OVER (
           PARTITION BY p.collection_id ORDER BY p.popularity DESC, p.id DESC
         ) AS rank_in_collection
         ${CATALOG_FROM} WHERE ${ACTIVE_PRODUCT} AND p.collection_id IS NOT NULL
       ) WHERE rank_in_collection = 1`,
    ),
    countActiveByCollection: db.prepare<[], { collection_id: number; count: number }>(
      `SELECT p.collection_id, COUNT(*) AS count ${CATALOG_FROM}
       WHERE ${ACTIVE_PRODUCT} AND p.collection_id IS NOT NULL GROUP BY p.collection_id`,
    ),
    update: db.prepare<[ProductUpdateRow & { id: number }], ProductRow>(
      `UPDATE products SET
         sku = @sku, slug = @slug, name = @name, description = @description, care_text = @care_text,
         category_id = @category_id, collection_id = @collection_id, metal_id = @metal_id,
         metal_color = @metal_color, purity = @purity, insert_name = @insert_name,
         weight_g = @weight_g, width_mm = @width_mm, price = @price, old_price = @old_price,
         is_new = @is_new, is_active = @is_active, updated_at = datetime('now')
       WHERE id = @id RETURNING *`,
    ),
    setActive: db.prepare<[number, number]>(
      `UPDATE products SET is_active = ?, updated_at = datetime('now') WHERE id = ?`,
    ),
    delete: db.prepare<[number]>('DELETE FROM products WHERE id = ?'),
    countByCategory: db.prepare<[], { key: number; count: number }>(
      'SELECT category_id AS key, COUNT(*) AS count FROM products GROUP BY category_id',
    ),
    countByCollection: db.prepare<[], { key: number; count: number }>(
      `SELECT collection_id AS key, COUNT(*) AS count FROM products
       WHERE collection_id IS NOT NULL GROUP BY collection_id`,
    ),
    // без updated_at: «дата изменения» в админке — правка админом, а не продажа (решение
    // заказчика, отклонение от TECH.md §6.2)
    incrementPopularity: db.prepare<[number, number]>(
      'UPDATE products SET popularity = popularity + ? WHERE id = ?',
    ),
    insert: db.prepare<[ProductInsertRow], ProductRow>(
      `INSERT INTO products (
         sku, slug, name, description, care_text, category_id, collection_id, metal_id,
         metal_color, purity, insert_name, weight_g, width_mm, price, old_price,
         is_new, is_active, popularity, created_at, updated_at
       ) VALUES (
         @sku, @slug, @name, @description, @care_text, @category_id, @collection_id, @metal_id,
         @metal_color, @purity, @insert_name, @weight_g, @width_mm, @price, @old_price,
         @is_new, @is_active, @popularity,
         COALESCE(@created_at, datetime('now')), COALESCE(@created_at, datetime('now'))
       ) RETURNING *`,
    ),
  };
}

export class ProductRepository
  extends BaseRepository<ProductRow, Product>
  implements IProductRepository
{
  private readonly statements: ReturnType<typeof prepareStatements>;

  constructor(db: Database) {
    super(db, 'products');
    this.statements = prepareStatements(db);
  }

  protected override toEntity(row: ProductRow): Product {
    return ProductMapper.toEntity(row);
  }

  findBySku(sku: string): Product | null {
    const row = this.statements.findBySku.get(sku);
    return row ? this.toEntity(row) : null;
  }

  findBySlug(slug: string): Product | null {
    const row = this.statements.findBySlug.get(slug);
    return row ? this.toEntity(row) : null;
  }

  findActiveBySlug(slug: string): Product | null {
    const row = this.statements.findActiveBySlug.get(slug);
    return row ? this.toEntity(row) : null;
  }

  findActiveByIds(ids: readonly number[]): Product[] {
    if (ids.length === 0) return [];
    return this.mapMany(
      this.db
        .prepare<number[], ProductRow>(
          `SELECT p.* ${CATALOG_FROM} WHERE ${ACTIVE_PRODUCT} AND p.id IN (${sqlPlaceholders(ids)})`,
        )
        .all(...ids),
    );
  }

  findCatalogPage(
    filter: CatalogFilter,
    sort: CatalogSort,
    limit: number,
    offset: number,
  ): Product[] {
    return this.mapMany(
      this.all<ProductRow>(ProductQueryBuilder.fromFilter(filter).buildPage(sort, limit, offset)),
    );
  }

  countCatalog(filter: CatalogFilter): number {
    return (
      this.all<{ count: number }>(ProductQueryBuilder.fromFilter(filter).buildCount())[0]?.count ??
      0
    );
  }

  findFacets(scope: CatalogScope): CatalogFacets {
    const builder = ProductQueryBuilder.fromFilter(scope);
    const range = this.all<{ min: number | null; max: number | null }>(
      builder.buildPriceRange(),
    )[0];
    return {
      priceMin: range?.min ?? null,
      priceMax: range?.max ?? null,
      sizes: this.all<{ size: number }>(builder.buildSizes()).map((row) => row.size),
      metalIds: this.all<{ metal_id: number }>(builder.buildMetalIds()).map((row) => row.metal_id),
    };
  }

  listNew(limit: number): Product[] {
    return this.mapMany(this.statements.listNew.all(limit));
  }

  listSimilar(product: Product, limit: number): Product[] {
    return this.mapMany(
      this.statements.listSimilar.all(product.categoryId, product.id, product.collectionId, limit),
    );
  }

  listCollectionLeaders(): Product[] {
    return this.mapMany(this.statements.listCollectionLeaders.all());
  }

  countActiveByCollection(): ReadonlyMap<number, number> {
    return new Map(
      this.statements.countActiveByCollection.all().map((row) => [row.collection_id, row.count]),
    );
  }

  update(id: number, data: ProductUpdate): Product {
    return this.insertedEntity(
      this.statements.update.get({ ...ProductMapper.toUpdateRow(data), id }),
    );
  }

  setActive(id: number, active: boolean): void {
    this.statements.setActive.run(active ? 1 : 0, id);
  }

  delete(id: number): void {
    this.statements.delete.run(id);
  }

  findAdminPage(filter: AdminProductFilter, limit: number, offset: number): AdminProductEntry[] {
    return this.all<AdminProductRow>(buildAdminProductQuery(filter, { limit, offset })).map(
      ({ category_name, total_stock, thumb_path, ...row }) => ({
        ...this.toEntity(row),
        categoryName: category_name,
        totalStock: total_stock,
        thumbPath: thumb_path,
      }),
    );
  }

  countAdmin(filter: AdminProductFilter): number {
    return this.all<{ count: number }>(buildAdminProductQuery(filter))[0]?.count ?? 0;
  }

  countByCategory(): ReadonlyMap<number, number> {
    return new Map(this.statements.countByCategory.all().map((row) => [row.key, row.count]));
  }

  countByCollection(): ReadonlyMap<number, number> {
    return new Map(this.statements.countByCollection.all().map((row) => [row.key, row.count]));
  }

  listVisible(): Product[] {
    return this.mapMany(this.statements.listVisible.all());
  }

  incrementPopularity(productId: number, by: number): void {
    this.statements.incrementPopularity.run(by, productId);
  }

  create(data: NewProduct): Product {
    return this.insertedEntity(this.statements.insert.get(ProductMapper.toInsertRow(data)));
  }

  /** Запрос из ProductQueryBuilder: SQL собран из белых списков, значения — параметры. */
  private all<T>(query: BuiltQuery): T[] {
    return this.db.prepare<unknown[], T>(query.sql).all(...query.params);
  }
}
