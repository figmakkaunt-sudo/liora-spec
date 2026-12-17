import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { AdminCard } from '@/components/admin/admin-card';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import {
  PaymentStatusBadge,
  UserRoleBadge,
  UserStatusBadge,
} from '@/components/admin/status-badges';
import { UserAccessActions } from '@/components/admin/user-access-actions';
import { OrderStatusBadge } from '@/components/common/order-status-badge';
import { formatShortDateTime } from '@/lib/format-date';
import { formatPrice } from '@/lib/format-price';
import { getServices } from '@/server/container';
import { requireAdmin } from '@/server/session';
import { ADMIN_USERS_PATH, adminOrderPath } from '@/shared/constants/navigation';
import type { AdminUserOrderDto } from '@/shared/dto/admin-users.dto';
import { fullName } from '@/shared/utils/full-name';
import { parsePositiveId } from '@/shared/utils/route-params';

function loadUser(rawId: string) {
  const id = parsePositiveId(rawId);
  return id === null ? null : getServices().adminUsers.getCard(id);
}

export async function generateMetadata({
  params,
}: PageProps<'/admin/users/[id]'>): Promise<Metadata> {
  const user = loadUser((await params).id);
  return { title: user ? fullName(user.firstName, user.lastName) : 'Пользователь не найден' };
}

const ORDER_COLUMNS: readonly DataTableColumn<AdminUserOrderDto>[] = [
  {
    key: 'number',
    header: 'Номер',
    cell: (order) => (
      <Link
        href={adminOrderPath(order.id)}
        className="font-medium whitespace-nowrap hover:underline focus-visible:outline-2 focus-visible:outline-ring"
      >
        {order.number}
      </Link>
    ),
  },
  {
    key: 'date',
    header: 'Дата',
    className: 'text-text-muted',
    cell: (order) => formatShortDateTime(order.createdAt),
  },
  { key: 'items', header: 'Товаров', className: 'text-right', cell: (order) => order.itemsCount },
  {
    key: 'total',
    header: 'Сумма',
    className: 'text-right whitespace-nowrap',
    cell: (order) => formatPrice(order.total),
  },
  {
    key: 'payment',
    header: 'Оплата',
    cell: (order) => <PaymentStatusBadge status={order.paymentStatus} />,
  },
  { key: 'status', header: 'Статус', cell: (order) => <OrderStatusBadge status={order.status} /> },
];

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-text-muted">{term}</dt>
      <dd className="text-sm break-words">{children}</dd>
    </div>
  );
}

/** Карточка пользователя (TECH.md §4.11.4): профиль, блокировка и роль, список его заказов. */
export default async function AdminUserPage({ params }: PageProps<'/admin/users/[id]'>) {
  const user = loadUser((await params).id);
  if (!user) notFound();
  const admin = await requireAdmin();
  const name = fullName(user.firstName, user.lastName);
  const isSelf = user.id === admin.id;

  return (
    <>
      <Link
        href={ADMIN_USERS_PATH}
        className="mb-3 inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-ring"
      >
        <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
        Все пользователи
      </Link>
      <AdminPageHeader
        title={name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            {user.email}
            <UserRoleBadge role={user.role} />
            <UserStatusBadge status={user.status} />
          </span>
        }
        actions={
          isSelf ? (
            <p className="max-w-64 text-xs text-text-muted">
              Это ваша учётная запись: заблокировать себя или снять с себя права нельзя.
            </p>
          ) : (
            <UserAccessActions
              layout="buttons"
              user={{ id: user.id, name, role: user.role, status: user.status }}
            />
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <AdminCard title="Профиль" className="self-start">
          <dl className="flex flex-col gap-3">
            <Fact term="Имя">{user.firstName}</Fact>
            <Fact term="Фамилия">
              {user.lastName ?? <span className="text-text-muted">—</span>}
            </Fact>
            <Fact term="Email">{user.email}</Fact>
            <Fact term="Телефон">{user.phone ?? <span className="text-text-muted">—</span>}</Fact>
            <Fact term="Зарегистрирован">{formatShortDateTime(user.createdAt)}</Fact>
            <Fact term="Email подтверждён">
              {user.emailVerifiedAt ? (
                formatShortDateTime(user.emailVerifiedAt)
              ) : (
                <span className="text-text-muted">нет</span>
              )}
            </Fact>
          </dl>
        </AdminCard>

        <AdminCard
          title="Заказы"
          className="self-start"
          aside={<span className="text-sm text-text-muted">{user.ordersCount}</span>}
        >
          <DataTable
            caption={`Заказы пользователя ${name}`}
            columns={ORDER_COLUMNS}
            rows={user.orders}
            rowKey={(order) => order.id}
            empty="Заказов пока нет"
            tableClassName="min-w-[36rem]"
          />
        </AdminCard>
      </div>
    </>
  );
}
