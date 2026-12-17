// npm run db:reset — удалить БД и сгенерированные фото → миграции → сид (TECH.md §5.4)
import { rmSync } from 'node:fs';
import { join } from 'node:path';

import { getEnv } from '@/server/config/env';
import { closeDatabase, getDatabase } from '@/server/db/connection';
import { UPLOADS_DIR } from '@/server/modules/media/file.storage';

import { loadEnv, migrate, runTask, seed } from './db-tasks';

loadEnv();

await runTask(async () => {
  const databasePath = getEnv().DATABASE_PATH;
  for (const suffix of ['', '-wal', '-shm']) rmSync(`${databasePath}${suffix}`, { force: true });
  // Фото без записей в БД стали бы сиротами — удаляем вместе с базой (.gitkeep остаётся)
  for (const dir of ['products', 'categories', 'staging']) {
    rmSync(join(UPLOADS_DIR, dir), { recursive: true, force: true });
  }
  console.log(`Удалены ${databasePath} и public/uploads/{products,categories,staging}`);

  try {
    const db = getDatabase();
    migrate(db);
    await seed(db);
  } finally {
    closeDatabase();
  }
});
