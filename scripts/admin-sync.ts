// npm run db:admin — администратор из ADMIN_EMAIL / ADMIN_PASSWORD в уже наполненной базе.
// Для сервера с перенесённой БД, где db:seed не запускается (DEPLOY.md). Пароль и email
// администратора в вывод не попадают.
import { parseEnv } from '@/server/config/env';
import { closeDatabase, getDatabase } from '@/server/db/connection';
import { createAdminAccountSync } from '@/server/db/seed';

import { loadEnv, runTask } from './db-tasks';

loadEnv();

/** «a***@liora.local» — чтобы вывод можно было показать, не раскрывая адресов */
function maskEmail(email: string): string {
  const [name = '', domain = ''] = email.split('@');
  return `${name.slice(0, 1)}***@${domain}`;
}

await runTask(async () => {
  const env = parseEnv(process.env);
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    throw new Error('Задайте ADMIN_EMAIL и ADMIN_PASSWORD в .env');
  }
  try {
    const report = await createAdminAccountSync(getDatabase()).run({
      email: env.ADMIN_EMAIL,
      password: env.ADMIN_PASSWORD,
    });
    console.log(
      report.admin === 'created'
        ? 'Администратор из ADMIN_EMAIL создан (активен, пароль из ADMIN_PASSWORD)'
        : 'Администратор из ADMIN_EMAIL обновлён: пароль из ADMIN_PASSWORD, роль admin, активен',
    );
    if (report.blocked.length === 0) console.log('Других администраторов сида нет');
    for (const email of report.blocked) {
      console.log(`Заблокирован администратор сида: ${maskEmail(email)}`);
    }
  } finally {
    closeDatabase();
  }
});
