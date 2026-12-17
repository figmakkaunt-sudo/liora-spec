import type { Metadata } from 'next';
import Link from 'next/link';

import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { OrdersFilters } from '@/components/admin/orders-filters';
import { PaymentStatusBadge } from '@/components/admin/status-badges';
import { OrderStatusBadge } from '@/components/common/order-status-badge';
import { Pagination } from '@/components/common/pagination';
import { formatShortDateTime } from '@/lib/format-date';
import { formatPrice } from '@/lib/format-price';
import { getServices } from '@/server/container';
import { DELIVERY_METHOD_LABELS, PAYMENT_METHOD_LABELS } from '@/shared/constants/labels';
import { ADMIN_ORDERS_PATH, adminOrderPath } from '@/shared/constants/navigation';
import type { AdminOrderListItemDto } from '@/shared/dto/admin-orders.dto';
import { adminOrdersQuerySchema } from '@/shared/schemas/admin-orders-query';

export const metadata: Metadata = { title: 'Заказы' };

const COLUMNS: readonly DataTableColumn<AdminOrderListItemDto>[] = [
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
  {
    key: 'customer',
    header: 'Покупатель',
    className: 'whitespace-normal',
    cell: (order) => (
      <div className="flex flex-col">
        <span>{order.customerName}</span>
        <span className="text-xs whitespace-nowrap text-text-muted">{order.customerPhone}</span>
      </div>
    ),
  },
  {
    key: 'total',
    header: 'Сумма',
    className: 'text-right whitespace-nowrap',
    cell: (order) => formatPrice(order.total),
  },
  {
    key: 'payment',
    header: 'Оплата',
    className: 'max-w-52 whitespace-normal',
    cell: (order) => (
      <div className="flex flex-col items-start gap-1">
        <span className="text-xs">{PAYMENT_METHOD_LABELS[order.paymentMethod].label}</span>
        <PaymentStatusBadge status={order.paymentStatus} />
      </div>
    ),
  },
  {
    key: 'delivery',
    header: 'Доставка',
    className: 'max-w-52 whitespace-normal',
    cell: (order) => (
      <div className="flex flex-col">
        <span className="text-xs">{DELIVERY_METHOD_LABELS[order.deliveryMethod]}</span>
        <span className="text-xs text-text-muted">{order.city}</span>
      </div>
    ),
  },
  {
    key: 'status',
    header: 'Статус',
    cell: (order) => <OrderStatusBadge status={order.status} />,
  },
];

/** Заказы (TECH.md §4.11.3): поиск, фильтры, период, серверная пагинация по 20 — всё в URL. */
export default async function AdminOrdersPage({ searchParams }: PageProps<'/admin/orders'>) {
  // searchParams Next — прокси: копия в обычный объект перед Zod
  const params = { ...(await searchParams) };
  const query = adminOrdersQuerySchema.parse(params);
  const page = getServices().adminOrders.list(query);

  return (
    <>
      <AdminPageHeader title="Заказы" description={`Найдено: ${String(page.total)}`} />
      <OrdersFilters query={query} />
      <DataTable
        caption="Заказы магазина"
        columns={COLUMNS}
        rows={page.items}
        rowKey={(order) => order.id}
        empty="Заказов не найдено — измените поиск или фильтры"
      />
      <Pagination
        page={page.page}
        totalPages={page.totalPages}
        pathname={ADMIN_ORDERS_PATH}
        searchParams={params}
        className="mt-6"
      />
    </>
  );
}
