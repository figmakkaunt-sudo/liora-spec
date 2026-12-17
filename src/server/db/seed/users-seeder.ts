import 'server-only';

import { randomBytes } from 'node:crypto';

import type { NewUser } from '@/server/modules/auth/auth.types';
import type { IPasswordHasher } from '@/server/modules/auth/password-hasher';
import type { IUserRepository } from '@/server/modules/auth/user.repository';

/** Демо-покупатель для заполнения каталога и истории заказов. */
export const DEMO_CUSTOMER = {
  email: 'demo@liora.local',
  firstName: 'Анна',
  lastName: 'Смирнова',
  phone: '+7 (900) 123-45-67',
} as const;

/** Имя администратора из ADMIN_EMAIL — по нему AdminAccountSync узнаёт администраторов сида */
export const SEED_ADMIN_FIRST_NAME = 'Администратор';

export type UsersSeedReport = {
  created: string[];
  existing: string[];
  /** Почему администратор не создан (нет ADMIN_EMAIL / ADMIN_PASSWORD) */
  skipped: string[];
};

type UsersSeederDeps = {
  users: IUserRepository;
  hasher: IPasswordHasher;
  /** Первый администратор из ADMIN_EMAIL / ADMIN_PASSWORD (TECH.md §4.11.5) */
  admin: { email: string; password: string } | null;
  now: () => Date;
};

/**
 * Пользователи сида: администратор и демо-покупатель, оба активные и подтверждённые.
 * Идемпотентен по email: существующие не перезаписываются — пароль, изменённый
 * на сайте, переживёт повторный db:seed.
 */
export class UsersSeeder {
  constructor(private readonly deps: UsersSeederDeps) {}

  async run(): Promise<UsersSeedReport> {
    const report: UsersSeedReport = { created: [], existing: [], skipped: [] };
    const { admin } = this.deps;

    if (admin) {
      await this.ensure(report, admin.password, {
        email: admin.email.toLowerCase(),
        firstName: SEED_ADMIN_FIRST_NAME,
        role: 'admin',
      });
    } else {
      report.skipped.push('администратор: не заданы ADMIN_EMAIL и ADMIN_PASSWORD');
    }

    await this.ensure(report, randomBytes(24).toString('base64url'), {
      email: DEMO_CUSTOMER.email,
      firstName: DEMO_CUSTOMER.firstName,
      lastName: DEMO_CUSTOMER.lastName,
      phone: DEMO_CUSTOMER.phone,
      role: 'customer',
    });
    return report;
  }

  private async ensure(
    report: UsersSeedReport,
    password: string,
    user: Omit<NewUser, 'passwordHash' | 'status'>,
  ): Promise<void> {
    if (this.deps.users.findByEmail(user.email)) {
      report.existing.push(user.email);
      return;
    }
    this.deps.users.create({
      ...user,
      passwordHash: await this.deps.hasher.hash(password),
      status: 'active',
      emailVerifiedAt: this.deps.now(),
    });
    report.created.push(user.email);
  }
}
