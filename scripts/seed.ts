// npm run db:seed — наполняет БД; идемпотентен: повторный запуск ничего не дублирует (TECH.md §6.4)
import { closeDatabase, getDatabase } from '@/server/db/connection';

import { loadEnv, migrate, runTask, seed } from './db-tasks';

loadEnv();

await runTask(async () => {
  try {
    const db = getDatabase();
    // сид работает с актуальной схемой: недостающие миграции применяются автоматически
    migrate(db);
    await seed(db);
  } finally {
    closeDatabase();
  }
});
