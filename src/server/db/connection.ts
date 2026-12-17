import 'server-only';

import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

import BetterSqlite3, { type Database } from 'better-sqlite3';

import { getEnv } from '@/server/config/env';

const IN_MEMORY = ':memory:';

/** Нижний регистр с «ё» → «е»: поиск «желтого» находит «жёлтого». */
export function casefold(value: string): string {
  return value.toLocaleLowerCase('ru-RU').replaceAll('ё', 'е');
}

/** Настройки соединения из TECH.md §5.4 — общие для приложения, скриптов и тестов. */
export function configureDatabase(db: Database): Database {
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  // Встроенные LIKE/lower() в SQLite не понижают регистр кириллицы
  db.function('casefold', { deterministic: true }, (value: unknown) =>
    typeof value === 'string' ? casefold(value) : value,
  );
  return db;
}

export function openDatabase(path: string): Database {
  if (path !== IN_MEMORY) mkdirSync(dirname(path), { recursive: true });
  return configureDatabase(new BetterSqlite3(path));
}

// В dev HMR перезагружает модули — соединение храним в globalThis, чтобы не плодить новые
const globalForDb = globalThis as typeof globalThis & { lioraDb?: Database };

/** Соединение приложения (синглтон), путь — из DATABASE_PATH. */
export function getDatabase(): Database {
  globalForDb.lioraDb ??= openDatabase(getEnv().DATABASE_PATH);
  return globalForDb.lioraDb;
}

export function closeDatabase(): void {
  globalForDb.lioraDb?.close();
  globalForDb.lioraDb = undefined;
}
