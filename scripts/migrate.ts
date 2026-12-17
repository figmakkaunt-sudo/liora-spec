// npm run db:migrate — применяет новые миграции (TECH.md §5.4)
import { closeDatabase, getDatabase } from '@/server/db/connection';

import { loadEnv, migrate, runTask } from './db-tasks';

loadEnv();

await runTask(() => {
  try {
    migrate(getDatabase());
  } finally {
    closeDatabase();
  }
});
