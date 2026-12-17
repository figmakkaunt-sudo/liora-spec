import 'server-only';

import type { Database } from 'better-sqlite3';

import { BaseRepository } from '@/server/core/base.repository';
import { sqlPlaceholders } from '@/server/db/sql-values';
import type {
  NewProductImage,
  ProductImage,
  ProductImageRow,
} from '@/server/modules/catalog/catalog.types';
import {
  ProductImageMapper,
  type ProductImageInsertRow,
} from '@/server/modules/catalog/product.mapper';

export interface IProductImageRepository {
  listByProduct(productId: number): ProductImage[];
  /** Фото нескольких товаров одним запросом — для сетки карточек */
  listByProducts(productIds: readonly number[]): ProductImage[];
  countByProduct(productId: number): number;
  create(data: NewProductImage): ProductImage;
  /** Подпись и порядок из формы товара */
  update(id: number, data: { alt: string | null; sortOrder: number }): void;
  delete(id: number): void;
}

function prepareStatements(db: Database) {
  return {
    listByProduct: db.prepare<[number], ProductImageRow>(
      'SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order, id',
    ),
    countByProduct: db.prepare<[number], { count: number }>(
      'SELECT COUNT(*) AS count FROM product_images WHERE product_id = ?',
    ),
    update: db.prepare<[string | null, number, number]>(
      'UPDATE product_images SET alt = ?, sort_order = ? WHERE id = ?',
    ),
    delete: db.prepare<[number]>('DELETE FROM product_images WHERE id = ?'),
    insert: db.prepare<[ProductImageInsertRow], ProductImageRow>(
      `INSERT INTO product_images (product_id, path, thumb_path, alt, width, height, sort_order)
       VALUES (@product_id, @path, @thumb_path, @alt, @width, @height, @sort_order)
       RETURNING *`,
    ),
  };
}

export class ProductImageRepository
  extends BaseRepository<ProductImageRow, ProductImage>
  implements IProductImageRepository
{
  private readonly statements: ReturnType<typeof prepareStatements>;

  constructor(db: Database) {
    super(db, 'product_images');
    this.statements = prepareStatements(db);
  }

  protected override toEntity(row: ProductImageRow): ProductImage {
    return ProductImageMapper.toEntity(row);
  }

  listByProduct(productId: number): ProductImage[] {
    return this.mapMany(this.statements.listByProduct.all(productId));
  }

  listByProducts(productIds: readonly number[]): ProductImage[] {
    if (productIds.length === 0) return [];
    return this.mapMany(
      this.db
        .prepare<number[], ProductImageRow>(
          `SELECT * FROM product_images WHERE product_id IN (${sqlPlaceholders(productIds)}) ORDER BY product_id, sort_order, id`,
        )
        .all(...productIds),
    );
  }

  countByProduct(productId: number): number {
    return this.statements.countByProduct.get(productId)?.count ?? 0;
  }

  update(id: number, data: { alt: string | null; sortOrder: number }): void {
    this.statements.update.run(data.alt, data.sortOrder, id);
  }

  delete(id: number): void {
    this.statements.delete.run(id);
  }

  create(data: NewProductImage): ProductImage {
    return this.insertedEntity(this.statements.insert.get(ProductImageMapper.toInsertRow(data)));
  }
}
