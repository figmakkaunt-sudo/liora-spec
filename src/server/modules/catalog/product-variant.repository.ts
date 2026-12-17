import 'server-only';

import type { Database } from 'better-sqlite3';

import { BaseRepository } from '@/server/core/base.repository';
import { sqlPlaceholders } from '@/server/db/sql-values';
import type {
  NewProductVariant,
  ProductVariant,
  ProductVariantRow,
} from '@/server/modules/catalog/catalog.types';
import {
  ProductVariantMapper,
  type ProductVariantInsertRow,
} from '@/server/modules/catalog/product.mapper';

export interface IProductVariantRepository {
  listByProduct(productId: number): ProductVariant[];
  listByProducts(productIds: readonly number[]): ProductVariant[];
  findByIds(ids: readonly number[]): ProductVariant[];
  create(data: NewProductVariant): ProductVariant;
  /**
   * Списание остатка при заказе. Условие stock >= qty в самом UPDATE: если остатка уже
   * не хватает (параллельный заказ), строка не меняется и возвращается false.
   */
  decrementStock(variantId: number, quantity: number): boolean;
  /** Возврат остатка при отмене заказа; false — варианта уже нет */
  incrementStock(variantId: number, quantity: number): boolean;
  /** Правка остатка из админки */
  updateStock(id: number, stock: number): void;
  delete(id: number): void;
}

function prepareStatements(db: Database) {
  return {
    // NULL-размер (товар без размеров) идёт первым, остальные — по возрастанию
    listByProduct: db.prepare<[number], ProductVariantRow>(
      'SELECT * FROM product_variants WHERE product_id = ? ORDER BY size IS NOT NULL, size',
    ),
    updateStock: db.prepare<[number, number]>('UPDATE product_variants SET stock = ? WHERE id = ?'),
    delete: db.prepare<[number]>('DELETE FROM product_variants WHERE id = ?'),
    decrementStock: db.prepare<[number, number, number]>(
      'UPDATE product_variants SET stock = stock - ? WHERE id = ? AND stock >= ?',
    ),
    incrementStock: db.prepare<[number, number]>(
      'UPDATE product_variants SET stock = stock + ? WHERE id = ?',
    ),
    insert: db.prepare<[ProductVariantInsertRow], ProductVariantRow>(
      `INSERT INTO product_variants (product_id, size, stock)
       VALUES (@product_id, @size, @stock)
       RETURNING *`,
    ),
  };
}

export class ProductVariantRepository
  extends BaseRepository<ProductVariantRow, ProductVariant>
  implements IProductVariantRepository
{
  private readonly statements: ReturnType<typeof prepareStatements>;

  constructor(db: Database) {
    super(db, 'product_variants');
    this.statements = prepareStatements(db);
  }

  protected override toEntity(row: ProductVariantRow): ProductVariant {
    return ProductVariantMapper.toEntity(row);
  }

  listByProduct(productId: number): ProductVariant[] {
    return this.mapMany(this.statements.listByProduct.all(productId));
  }

  listByProducts(productIds: readonly number[]): ProductVariant[] {
    if (productIds.length === 0) return [];
    return this.mapMany(
      this.db
        .prepare<number[], ProductVariantRow>(
          `SELECT * FROM product_variants WHERE product_id IN (${sqlPlaceholders(productIds)}) ORDER BY product_id, size IS NOT NULL, size`,
        )
        .all(...productIds),
    );
  }

  findByIds(ids: readonly number[]): ProductVariant[] {
    if (ids.length === 0) return [];
    return this.mapMany(
      this.db
        .prepare<number[], ProductVariantRow>(
          `SELECT * FROM product_variants WHERE id IN (${sqlPlaceholders(ids)})`,
        )
        .all(...ids),
    );
  }

  updateStock(id: number, stock: number): void {
    this.statements.updateStock.run(stock, id);
  }

  delete(id: number): void {
    this.statements.delete.run(id);
  }

  decrementStock(variantId: number, quantity: number): boolean {
    return this.statements.decrementStock.run(quantity, variantId, quantity).changes === 1;
  }

  incrementStock(variantId: number, quantity: number): boolean {
    return this.statements.incrementStock.run(quantity, variantId).changes === 1;
  }

  create(data: NewProductVariant): ProductVariant {
    return this.insertedEntity(this.statements.insert.get(ProductVariantMapper.toInsertRow(data)));
  }
}
