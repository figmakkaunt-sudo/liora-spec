import { AdminFilters } from '@/components/admin/admin-filters';
import { NativeSelect } from '@/components/admin/native-select';
import { USER_ROLE_LABELS, USER_STATUS_LABELS } from '@/shared/constants/labels';
import { ADMIN_USERS_PATH } from '@/shared/constants/navigation';
import { USER_ROLES, USER_STATUSES } from '@/shared/constants/user';
import type { AdminUsersQuery } from '@/shared/schemas/admin-users-query';

const ROLE_OPTIONS = USER_ROLES.map((value) => ({ value, label: USER_ROLE_LABELS[value] }));
const STATUS_OPTIONS = USER_STATUSES.map((value) => ({ value, label: USER_STATUS_LABELS[value] }));

/** Поиск и фильтры пользователей (TECH.md §4.11.4): роль и статус. */
export function UsersFilters({ query }: { query: AdminUsersQuery }) {
  return (
    <AdminFilters
      action={ADMIN_USERS_PATH}
      label="Поиск и фильтры пользователей"
      q={query.q}
      searchLabel="Поиск по имени, email или телефону"
      searchPlaceholder="Имя, email или телефон"
    >
      <NativeSelect
        name="role"
        aria-label="Роль"
        defaultValue={query.role ?? ''}
        placeholder="Все роли"
        options={ROLE_OPTIONS}
        className="w-44"
      />
      <NativeSelect
        name="status"
        aria-label="Статус"
        defaultValue={query.status ?? ''}
        placeholder="Все статусы"
        options={STATUS_OPTIONS}
        className="w-52"
      />
    </AdminFilters>
  );
}
