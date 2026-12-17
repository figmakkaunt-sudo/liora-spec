// Общая часть скриптов db:migrate / db:seed / db:reset
import { existsSync } from 'node:fs';

import type { Database } from 'better-sqlite3';

import { parseEnv } from '@/server/config/env';
import { Migrator } from '@/server/db/migrator';
import type { SeedReport } from '@/server/db/seed/catalog-seeder';
import { createCatalogSeeder, createOrdersSeeder, createUsersSeeder } from '@/server/db/seed';

/** Переменные окружения, как у Next: .env.local важнее .env (уже заданные не перезаписываются). */
export function loadEnv(): void {
  for (const file of ['.env.local', '.env']) {
    if (existsSync(file)) process.loadEnvFile(file);
  }
}

export function migrate(db: Database): void {
  const applied = new Migrator(db).migrate();
  console.log(
    applied.length > 0 ? `Применены миграции: ${applied.join(', ')}` : 'Новых миграций нет',
  );
}

export async function seed(db: Database): Promise<void> {
  const report = await createCatalogSeeder(db).run();
  printReport(report);

  const users = await createUsersSeeder(db, parseEnv(process.env)).run();
  console.log('Сид пользователей:');
  for (const email of users.created) console.log(`  создан:   ${email}`);
  for (const email of users.existing) console.log(`  уже был:  ${email}`);
  for (const reason of users.skipped) console.log(`  пропущен: ${reason}`);

  const orders = createOrdersSeeder(db).run();
  console.log('Демо-заказы:');
  for (const number of orders.created) console.log(`  создан:   ${number}`);
  if (orders.existing > 0) console.log(`  уже есть: ${String(orders.existing)}`);
  for (const reason of orders.skipped) console.log(`  пропущен: ${reason}`);
}

const SECTION_LABELS: Record<keyof SeedReport, string> = {
  metals: 'Металлы',
  categories: 'Категории',
  collections: 'Коллекции',
  products: 'Товары',
  variants: 'Варианты',
  reviews: 'Отзывы',
  productImages: 'Фото товаров',
  categoryImages: 'Фото категорий',
};

function printReport(report: SeedReport): void {
  console.log('Сид каталога:');
  for (const [section, label] of Object.entries(SECTION_LABELS)) {
    const counts = report[section as keyof SeedReport];
    console.log(
      `  ${label.padEnd(16)} создано: ${String(counts.created).padStart(3)}   уже было: ${String(counts.existing).padStart(3)}`,
    );
  }
}

/** Запуск задачи с понятным выводом ошибки и кодом выхода 1. */
export async function runTask(task: () => Promise<void> | void): Promise<void> {
  try {
    await task();
  } catch (error) {
    console.error('Ошибка:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
