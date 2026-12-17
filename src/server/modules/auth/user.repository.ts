import 'server-only';

import type { Database } from 'better-sqlite3';

import { BaseRepository } from '@/server/core/base.repository';
import type { BuiltQuery } from '@/server/db/sql-search';
import { toSqlDateTime } from '@/server/db/sql-values';
import type {
  AdminUserEntry,
  NewUser,
  User,
  UserProfileUpdate,
  UserRow,
} from '@/server/modules/auth/auth.types';
import { UserMapper } from '@/server/modules/auth/user.mapper';
import { buildAdminUserQuery, type AdminUserFilter } from '@/server/modules/users/admin-user-query';
import type { UserRole, UserStatus } from '@/shared/constants/user';

export interface IUserRepository {
  findById(id: number): User | null;
  /** Без учёта регистра: колонка email объявлена COLLATE NOCASE */
  findByEmail(email: string): User | null;
  create(data: NewUser): User;
  /** Повторная регистрация неподтверждённого email: новые имя и пароль */
  updatePendingRegistration(id: number, data: { firstName: string; passwordHash: string }): User;
  activate(id: number, verifiedAt: Date): User;
  updatePassword(id: number, passwordHash: string): void;
  updateProfile(id: number, data: UserProfileUpdate): User;
  /** Плитки админки: число покупателей (без администраторов) */
  countByRole(role: UserRole): number;
  /** Все пользователи с ролью, по id — для синхронизации администратора при деплое */
  findByRole(role: UserRole): User[];
  /** Список админки (TECH.md §4.11.4): пользователь + число заказов */
  findAdminPage(filter: AdminUserFilter, limit: number, offset: number): AdminUserEntry[];
  countAdmin(filter: AdminUserFilter): number;
  /** Блокировка и разблокировка */
  setStatus(id: number, status: UserStatus): void;
  setRole(id: number, role: UserRole): void;
}

type UserInsertRow = {
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string | null;
  phone: string | null;
  role: string;
  status: string;
  email_verified_at: string | null;
};

function prepareStatements(db: Database) {
  return {
    findByEmail: db.prepare<[string], UserRow>('SELECT * FROM users WHERE email = ?'),
    insert: db.prepare<[UserInsertRow], UserRow>(
      `INSERT INTO users (email, password_hash, first_name, last_name, phone, role, status, email_verified_at)
       VALUES (@email, @password_hash, @first_name, @last_name, @phone, @role, @status, @email_verified_at)
       RETURNING *`,
    ),
    updatePending: db.prepare<[{ id: number; first_name: string; password_hash: string }], UserRow>(
      `UPDATE users SET first_name = @first_name, password_hash = @password_hash,
         updated_at = datetime('now')
       WHERE id = @id AND status = 'pending' RETURNING *`,
    ),
    activate: db.prepare<[{ id: number; verified_at: string }], UserRow>(
      `UPDATE users SET status = 'active', email_verified_at = @verified_at,
         updated_at = datetime('now')
       WHERE id = @id RETURNING *`,
    ),
    countByRole: db.prepare<[string], { count: number }>(
      'SELECT COUNT(*) AS count FROM users WHERE role = ?',
    ),
    findByRole: db.prepare<[string], UserRow>('SELECT * FROM users WHERE role = ? ORDER BY id'),
    setStatus: db.prepare<[string, number]>(
      `UPDATE users SET status = ?, updated_at = datetime('now') WHERE id = ?`,
    ),
    setRole: db.prepare<[string, number]>(
      `UPDATE users SET role = ?, updated_at = datetime('now') WHERE id = ?`,
    ),
    updatePassword: db.prepare<[{ id: number; password_hash: string }]>(
      `UPDATE users SET password_hash = @password_hash, updated_at = datetime('now') WHERE id = @id`,
    ),
    updateProfile: db.prepare<
      [{ id: number; first_name: string; last_name: string | null; phone: string | null }],
      UserRow
    >(
      `UPDATE users SET first_name = @first_name, last_name = @last_name, phone = @phone,
         updated_at = datetime('now')
       WHERE id = @id RETURNING *`,
    ),
  };
}

export class UserRepository extends BaseRepository<UserRow, User> implements IUserRepository {
  private readonly statements: ReturnType<typeof prepareStatements>;

  constructor(db: Database) {
    super(db, 'users');
    this.statements = prepareStatements(db);
  }

  protected override toEntity(row: UserRow): User {
    return UserMapper.toEntity(row);
  }

  findByEmail(email: string): User | null {
    const row = this.statements.findByEmail.get(email);
    return row ? this.toEntity(row) : null;
  }

  create(data: NewUser): User {
    return this.insertedEntity(
      this.statements.insert.get({
        email: data.email,
        password_hash: data.passwordHash,
        first_name: data.firstName,
        last_name: data.lastName ?? null,
        phone: data.phone ?? null,
        role: data.role,
        status: data.status,
        email_verified_at: data.emailVerifiedAt ? toSqlDateTime(data.emailVerifiedAt) : null,
      }),
    );
  }

  updatePendingRegistration(id: number, data: { firstName: string; passwordHash: string }): User {
    return this.insertedEntity(
      this.statements.updatePending.get({
        id,
        first_name: data.firstName,
        password_hash: data.passwordHash,
      }),
    );
  }

  activate(id: number, verifiedAt: Date): User {
    return this.insertedEntity(
      this.statements.activate.get({ id, verified_at: toSqlDateTime(verifiedAt) }),
    );
  }

  countByRole(role: UserRole): number {
    return this.statements.countByRole.get(role)?.count ?? 0;
  }

  findByRole(role: UserRole): User[] {
    return this.statements.findByRole.all(role).map((row) => this.toEntity(row));
  }

  findAdminPage(filter: AdminUserFilter, limit: number, offset: number): AdminUserEntry[] {
    return this.all<UserRow & { orders_count: number }>(
      buildAdminUserQuery(filter, { limit, offset }),
    ).map(({ orders_count, ...row }) => ({ ...this.toEntity(row), ordersCount: orders_count }));
  }

  countAdmin(filter: AdminUserFilter): number {
    return this.all<{ count: number }>(buildAdminUserQuery(filter))[0]?.count ?? 0;
  }

  setStatus(id: number, status: UserStatus): void {
    this.statements.setStatus.run(status, id);
  }

  setRole(id: number, role: UserRole): void {
    this.statements.setRole.run(role, id);
  }

  /** Запрос из buildAdminUserQuery: условия — из кода, значения — параметры. */
  private all<T>(query: BuiltQuery): T[] {
    return this.db.prepare<unknown[], T>(query.sql).all(...query.params);
  }

  updatePassword(id: number, passwordHash: string): void {
    this.statements.updatePassword.run({ id, password_hash: passwordHash });
  }

  updateProfile(id: number, data: UserProfileUpdate): User {
    return this.insertedEntity(
      this.statements.updateProfile.get({
        id,
        first_name: data.firstName,
        last_name: data.lastName,
        phone: data.phone,
      }),
    );
  }
}
