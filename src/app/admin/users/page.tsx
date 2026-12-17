import type { Metadata } from 'next';
import Link from 'next/link';

import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { UserRoleBadge, UserStatusBadge } from '@/components/admin/status-badges';
import { UserAccessActions } from '@/components/admin/user-access-actions';
import { UsersFilters } from '@/components/admin/users-filters';
import { Pagination } from '@/components/common/pagination';
import { Badge } from '@/components/ui/badge';
import { formatShortDateTime } from '@/lib/format-date';
import { getServices } from '@/server/container';
import { requireAdmin } from '@/server/session';
import { ADMIN_USERS_PATH, adminUserPath } from '@/shared/constants/navigation';
import type { AdminUserListItemDto } from '@/shared/dto/admin-users.dto';
import { adminUsersQuerySchema } from '@/shared/schemas/admin-users-query';
import { fullName } from '@/shared/utils/full-name';

export const metadata: Metadata = { title: 'Пользователи' };

function columns(currentAdminId: number): readonly DataTableColumn<AdminUserListItemDto>[] {
  return [
    {
      key: 'name',
      header: 'Имя',
      className: 'whitespace-normal',
      cell: (user) => (
        <span className="flex flex-wrap items-center gap-1.5">
          <Link
            href={adminUserPath(user.id)}
            className="font-medium hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            {fullName(user.firstName, user.lastName)}
          </Link>
          {user.id === currentAdminId && <Badge variant="outline">Это вы</Badge>}
        </span>
      ),
    },
    { key: 'email', header: 'Email', cell: (user) => user.email },
    {
      key: 'phone',
      header: 'Телефон',
      cell: (user) => user.phone ?? <span className="text-text-muted">—</span>,
    },
    { key: 'role', header: 'Роль', cell: (user) => <UserRoleBadge role={user.role} /> },
    { key: 'status', header: 'Статус', cell: (user) => <UserStatusBadge status={user.status} /> },
    {
      key: 'created',
      header: 'Регистрация',
      className: 'text-text-muted',
      cell: (user) => formatShortDateTime(user.createdAt),
    },
    {
      key: 'orders',
      header: 'Заказов',
      className: 'text-right',
      cell: (user) => user.ordersCount,
    },
    {
      key: 'actions',
      header: <span className="sr-only">Действия</span>,
      className: 'w-12 text-right',
      cell: (user) =>
        user.id === currentAdminId ? null : (
          <UserAccessActions
            layout="menu"
            user={{
              id: user.id,
              name: fullName(user.firstName, user.lastName),
              role: user.role,
              status: user.status,
            }}
          />
        ),
    },
  ];
}

/** Пользователи (TECH.md §4.11.4): поиск, фильтры роли и статуса, блокировка и роль из меню строки. */
export default async function AdminUsersPage({ searchParams }: PageProps<'/admin/users'>) {
  const params = { ...(await searchParams) };
  const query = adminUsersQuerySchema.parse(params);
  const admin = await requireAdmin();
  const page = getServices().adminUsers.list(query);

  return (
    <>
      <AdminPageHeader title="Пользователи" description={`Найдено: ${String(page.total)}`} />
      <UsersFilters query={query} />
      <DataTable
        caption="Пользователи магазина"
        columns={columns(admin.id)}
        rows={page.items}
        rowKey={(user) => user.id}
        rowClassName={(user) => (user.status === 'blocked' ? 'bg-surface-muted/50' : undefined)}
        empty="Никого не найдено — измените поиск или фильтры"
      />
      <Pagination
        page={page.page}
        totalPages={page.totalPages}
        pathname={ADMIN_USERS_PATH}
        searchParams={params}
        className="mt-6"
      />
    </>
  );
}
