import 'server-only';

import type { Database } from 'better-sqlite3';

import { ACTIVE_PRODUCT, CATALOG_FROM } from '@/server/modules/catalog/product-query.builder';

export interface IFavoriteRepository {
  /** id товаров в избранном, свежие первыми; только то, что сейчас есть на витрине */
  listActiveProductIds(userId: number): number[];
  /** Повтор не ошибка: запись уже есть */
  add(userId: number, productId: number): void;
  remove(userId: number, productId: number): void;
}

function prepareStatements(db: Database) {
  return {
    listActive: db.prepare<[number], { product_id: number }>(
      `SELECT f.product_id ${CATALOG_FROM} JOIN favorites f ON f.product_id = p.id
       WHERE f.user_id = ? AND ${ACTIVE_PRODUCT}
       ORDER BY f.created_at DESC, f.rowid DESC`,
    ),
    add: db.prepare<[number, number]>(
      'INSERT OR IGNORE INTO favorites (user_id, product_id) VALUES (?, ?)',
    ),
    remove: db.prepare<[number, number]>(
      'DELETE FROM favorites WHERE user_id = ? AND product_id = ?',
    ),
  };
}

/** Избранное авторизованных (TECH.md §4.6). Ключ составной, поэтому без BaseRepository. */
export class FavoriteRepository implements IFavoriteRepository {
  private readonly statements: ReturnType<typeof prepareStatements>;

  constructor(db: Database) {
    this.statements = prepareStatements(db);
  }

  listActiveProductIds(userId: number): number[] {
    return this.statements.listActive.all(userId).map((row) => row.product_id);
  }

  add(userId: number, productId: number): void {
    this.statements.add.run(userId, productId);
  }

  remove(userId: number, productId: number): void {
    this.statements.remove.run(userId, productId);
  }
}
