import 'server-only';

import type { Database, Statement } from 'better-sqlite3';

/** Таблицы, с которыми работают репозитории. Имя таблицы — только из кода, не из ввода. */
export type TableName =
  | 'users'
  | 'sessions'
  | 'verification_codes'
  | 'categories'
  | 'collections'
  | 'metals'
  | 'products'
  | 'product_images'
  | 'product_variants'
  | 'reviews'
  | 'favorites'
  | 'orders'
  | 'order_items'
  | 'order_status_history';

export abstract class BaseRepository<TRow, TEntity> {
  private findByIdStatement: Statement<[number], TRow> | undefined;

  protected constructor(
    protected readonly db: Database,
    protected readonly table: TableName,
  ) {}

  protected abstract toEntity(row: TRow): TEntity;

  findById(id: number): TEntity | null {
    this.findByIdStatement ??= this.db.prepare<[number], TRow>(
      `SELECT * FROM ${this.table} WHERE id = ?`,
    );
    const row = this.findByIdStatement.get(id);
    return row ? this.toEntity(row) : null;
  }

  protected mapMany(rows: readonly TRow[]): TEntity[] {
    return rows.map((row) => this.toEntity(row));
  }

  /** Строка из INSERT … RETURNING: её отсутствие — нарушение инварианта, а не пользовательская ошибка. */
  protected insertedEntity(row: TRow | undefined): TEntity {
    if (!row) throw new Error(`INSERT в ${this.table} не вернул строку`);
    return this.toEntity(row);
  }
}
