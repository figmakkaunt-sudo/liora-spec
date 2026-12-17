import 'server-only';

import type { IUnitOfWork } from '@/server/core/unit-of-work';
import { SEED_ADMIN_FIRST_NAME } from '@/server/db/seed/users-seeder';
import type { IPasswordHasher } from '@/server/modules/auth/password-hasher';
import type { ISessionRepository } from '@/server/modules/auth/session.repository';
import type { IUserRepository } from '@/server/modules/auth/user.repository';

export type AdminAccountSyncReport = {
  /** created — учётной записи не было; updated — пароль, роль и статус приведены к нужным */
  admin: 'created' | 'updated';
  /** Email заблокированных администраторов сида */
  blocked: string[];
};

type AdminAccountSyncDeps = {
  users: Pick<
    IUserRepository,
    | 'findByEmail'
    | 'findByRole'
    | 'create'
    | 'updatePassword'
    | 'setRole'
    | 'setStatus'
    | 'activate'
  >;
  sessions: Pick<ISessionRepository, 'deleteByUser'>;
  hasher: IPasswordHasher;
  uow: IUnitOfWork;
  now: () => Date;
};

/**
 * Администратор из ADMIN_EMAIL / ADMIN_PASSWORD в уже наполненной базе (деплой с перенесённой БД,
 * где db:seed не запускается). Есть пользователь с этим email — новый пароль, роль admin,
 * статус active; нет — создаётся активный администратор. Прежние администраторы сида (имя
 * «Администратор», другой email) блокируются. Сессии затронутых пользователей удаляются.
 * Администраторов, назначенных в админке, не трогает.
 */
export class AdminAccountSync {
  constructor(private readonly deps: AdminAccountSyncDeps) {}

  async run(admin: { email: string; password: string }): Promise<AdminAccountSyncReport> {
    const { users, sessions, uow, now } = this.deps;
    const email = admin.email.toLowerCase();
    // хэш — до транзакции: она только синхронная
    const passwordHash = await this.deps.hasher.hash(admin.password);

    return uow.run(() => {
      const existing = users.findByEmail(email);
      let adminId: number;
      if (existing) {
        adminId = existing.id;
        users.updatePassword(existing.id, passwordHash);
        if (existing.role !== 'admin') users.setRole(existing.id, 'admin');
        if (existing.status === 'pending') users.activate(existing.id, now());
        if (existing.status === 'blocked') users.setStatus(existing.id, 'active');
        sessions.deleteByUser(existing.id);
      } else {
        adminId = users.create({
          email,
          passwordHash,
          firstName: SEED_ADMIN_FIRST_NAME,
          role: 'admin',
          status: 'active',
          emailVerifiedAt: now(),
        }).id;
      }

      const blocked: string[] = [];
      for (const user of users.findByRole('admin')) {
        if (user.id === adminId || user.status === 'blocked') continue;
        if (user.firstName !== SEED_ADMIN_FIRST_NAME) continue;
        users.setStatus(user.id, 'blocked');
        sessions.deleteByUser(user.id);
        blocked.push(user.email);
      }
      return { admin: existing ? 'updated' : 'created', blocked };
    });
  }
}
