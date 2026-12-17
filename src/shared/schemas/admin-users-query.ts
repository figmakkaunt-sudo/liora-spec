import { z } from 'zod';

import { USER_ROLES, USER_STATUSES, type UserRole, type UserStatus } from '@/shared/constants/user';
import { enumValue, pageNumber, searchText } from '@/shared/schemas/query-params';

/** Параметры списка пользователей админки (TECH.md §4.11.4): ?q=…&role=…&status=…&page=… */
export type AdminUsersQuery = {
  /** Поиск по имени, email или телефону */
  q: string;
  role: UserRole | null;
  status: UserStatus | null;
  page: number;
};

export const adminUsersQuerySchema = z
  .record(z.string(), z.unknown())
  .transform((params): AdminUsersQuery => ({
    q: searchText(params.q),
    role: enumValue(params.role, USER_ROLES),
    status: enumValue(params.status, USER_STATUSES),
    page: pageNumber(params.page),
  }));
