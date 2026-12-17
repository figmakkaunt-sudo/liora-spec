import 'server-only';

import type { Database } from 'better-sqlite3';

import type { Env } from '@/server/config/env';
import { createContainer, createRepositories } from '@/server/container';
import { AdminAccountSync } from '@/server/db/seed/admin-account-sync';
import { CatalogSeeder } from '@/server/db/seed/catalog-seeder';
import { OrdersSeeder } from '@/server/db/seed/orders-seeder';
import { SharpPlaceholderGenerator } from '@/server/db/seed/placeholder-generator';
import { LocalSeedPhotos, SEED_PHOTOS_DIR } from '@/server/db/seed/seed-photos';
import { UsersSeeder } from '@/server/db/seed/users-seeder';
import { Argon2PasswordHasher } from '@/server/modules/auth/password-hasher';
import { LocalFileStorage, UPLOADS_DIR } from '@/server/modules/media/file.storage';

/**
 * Сидер с реальными зависимостями: файлы — в public/uploads; настоящие фото — из seed/photos,
 * плейсхолдеры для остальных — через sharp.
 */
export function createCatalogSeeder(db: Database): CatalogSeeder {
  const { repositories, uow } = createContainer(db);
  return new CatalogSeeder({
    repositories,
    uow,
    storage: new LocalFileStorage(UPLOADS_DIR),
    placeholders: new SharpPlaceholderGenerator(),
    photos: new LocalSeedPhotos(SEED_PHOTOS_DIR),
  });
}

/** Сидер пользователей: пароли — argon2id, администратор — из переменных окружения. */
export function createUsersSeeder(db: Database, env: Env): UsersSeeder {
  return new UsersSeeder({
    users: createRepositories(db).users,
    hasher: new Argon2PasswordHasher(),
    admin:
      env.ADMIN_EMAIL && env.ADMIN_PASSWORD
        ? { email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD }
        : null,
    now: () => new Date(),
  });
}

/** Администратор из ADMIN_EMAIL / ADMIN_PASSWORD в перенесённой базе (npm run db:admin, деплой). */
export function createAdminAccountSync(db: Database): AdminAccountSync {
  const { repositories, uow } = createContainer(db);
  return new AdminAccountSync({
    users: repositories.users,
    sessions: repositories.sessions,
    hasher: new Argon2PasswordHasher(),
    uow,
    now: () => new Date(),
  });
}

/** Демо-заказы — после каталога (нужны фото товаров) и пользователей (нужен демо-покупатель). */
export function createOrdersSeeder(db: Database): OrdersSeeder {
  const { repositories, uow } = createContainer(db);
  return new OrdersSeeder({ repositories, uow, now: () => new Date() });
}
