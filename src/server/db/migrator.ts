import 'server-only';

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { Database } from 'better-sqlite3';

export type Migration = {
  /** Имя файла без расширения: 001_init */
  version: string;
  sql: string;
};

const MIGRATIONS_DIR = fileURLToPath(new URL('./migrations/', import.meta.url));
const MIGRATION_FILE = /^\d{3}_[a-z0-9_]+\.sql$/;

/** Читает нумерованные .sql-файлы миграций по порядку номеров. */
export function loadMigrations(dir: string = MIGRATIONS_DIR): Migration[] {
  return readdirSync(dir)
    .filter((file) => MIGRATION_FILE.test(file))
    .sort()
    .map((file) => ({
      version: file.replace(/\.sql$/, ''),
      sql: readFileSync(join(dir, file), 'utf8'),
    }));
}

/** Применяет ещё не применённые миграции; каждая — в своей транзакции вместе с записью версии. */
export class Migrator {
  constructor(
    private readonly db: Database,
    private readonly migrations: readonly Migration[] = loadMigrations(),
  ) {}

  /** Версии, применённые этим вызовом. */
  migrate(): string[] {
    this.db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
      version     TEXT PRIMARY KEY,
      applied_at  TEXT NOT NULL DEFAULT (datetime('now'))
    )`);

    const applied = new Set(this.appliedVersions());
    const record = this.db.prepare<[string]>('INSERT INTO schema_migrations (version) VALUES (?)');
    const pending = this.migrations.filter((migration) => !applied.has(migration.version));

    for (const migration of pending) {
      this.db.transaction(() => {
        this.db.exec(migration.sql);
        record.run(migration.version);
      })();
    }
    return pending.map((migration) => migration.version);
  }

  appliedVersions(): string[] {
    return this.db
      .prepare<[], { version: string }>('SELECT version FROM schema_migrations ORDER BY version')
      .all()
      .map((row) => row.version);
  }
}
