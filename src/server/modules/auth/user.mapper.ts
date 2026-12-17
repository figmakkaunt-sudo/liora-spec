import 'server-only';

import { fromSqlDateTime, toEnumValue } from '@/server/db/sql-values';
import type { User, UserRow } from '@/server/modules/auth/auth.types';
import { USER_ROLES, USER_STATUSES } from '@/shared/constants/user';
import type { SessionUserDto } from '@/shared/dto/user.dto';

export const UserMapper = {
  toEntity(row: UserRow): User {
    return {
      id: row.id,
      email: row.email,
      passwordHash: row.password_hash,
      firstName: row.first_name,
      lastName: row.last_name,
      phone: row.phone,
      role: toEnumValue(row.role, USER_ROLES, 'users.role'),
      status: toEnumValue(row.status, USER_STATUSES, 'users.status'),
      emailVerifiedAt: row.email_verified_at ? fromSqlDateTime(row.email_verified_at) : null,
      createdAt: fromSqlDateTime(row.created_at),
      updatedAt: fromSqlDateTime(row.updated_at),
    };
  },

  /** Пользователь для UI: перечень полей явный — хэш пароля сюда не попадёт даже случайно. */
  toSessionUser(user: User): SessionUserDto {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      role: user.role,
    };
  },
} as const;
