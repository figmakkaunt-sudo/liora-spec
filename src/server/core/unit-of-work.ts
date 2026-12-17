import 'server-only';

import type { Database } from 'better-sqlite3';

/** Атомарное выполнение нескольких операций репозиториев. */
export interface IUnitOfWork {
  /** Выполняет work в транзакции; исключение откатывает все изменения. Только синхронный код. */
  run<T>(work: () => T): T;
}

export class SqliteUnitOfWork implements IUnitOfWork {
  constructor(private readonly db: Database) {}

  run<T>(work: () => T): T {
    // better-sqlite3 сам превращает вложенные транзакции в SAVEPOINT
    return this.db.transaction(work)();
  }
}
