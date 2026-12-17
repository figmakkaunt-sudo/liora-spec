import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { AdminCard } from '@/components/admin/admin-card';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { MarkPaidButton } from '@/components/admin/mark-paid-button';
import { OrderStatusControl } from '@/components/admin/order-status-control';
import { PaymentStatusBadge } from '@/components/admin/status-badges';
import { OrderStatusBadge } from '@/components/common/order-status-badge';
import { OrderTotals } from '@/components/shop/order-totals';
import { formatShortDateTime } from '@/lib/format-date';
import { formatPrice } from '@/lib/format-price';
import { getServices } from '@/server/container';
import {
  DELIVERY_METHOD_LABELS,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  USER_ROLE_LABELS,
} from '@/shared/constants/labels';
import { ADMIN_ORDERS_PATH, adminUserPath } from '@/shared/constants/navigation';
import type { AdminOrderHistoryEntryDto } from '@/shared/dto/admin-orders.dto';
import type { OrderItemDto } from '@/shared/dto/order.dto';
import { parsePositiveId } from '@/shared/utils/route-params';

function loadOrder(rawId: string) {
  const id = parsePositiveId(rawId);
  return id === null ? null : getServices().adminOrders.getDetails(id);
}

export async function generateMetadata({
  params,
}: PageProps<'/admin/orders/[id]'>): Promise<Metadata> {
  const order = loadOrder((await params).id);
  return { title: order ? `Заказ ${order.number}` : 'Заказ не найден' };
}

const ITEM_COLUMNS: readonly DataTableColumn<OrderItemDto>[] = [
  {
    key: 'thumb',
    header: <span className="sr-only">Фото</span>,
    className: 'w-14',
    cell: (item) => (
      <div className="relative size-10 overflow-hidden rounded-md bg-surface-muted">
        {item.imageSrc && (
          <Image src={item.imageSrc} alt="" fill sizes="40px" className="object-cover" />
        )}
      </div>
    ),
  },
  {
    key: 'name',
    header: 'Товар',
    className: 'whitespace-normal',
    cell: (item) => (
      <div className="flex flex-col">
        <span className="font-medium">{item.name}</span>
        <span className="text-xs text-text-muted">
          {item.sku}
          {item.sizeLabel && ` · размер ${item.sizeLabel}`}
        </span>
      </div>
    ),
  },
  {
    key: 'price',
    header: 'Цена',
    className: 'text-right whitespace-nowrap',
    cell: (item) => (
      <div className="flex flex-col items-end">
        <span>{formatPrice(item.unitPrice)}</span>
        {item.unitOldPrice !== null && (
          <s className="text-xs text-text-muted">{formatPrice(item.unitOldPrice)}</s>
        )}
      </div>
    ),
  },
  {
    key: 'quantity',
    header: 'Кол-во',
    className: 'text-right',
    cell: (item) => item.quantity,
  },
  {
    key: 'total',
    header: 'Сумма',
    className: 'text-right whitespace-nowrap font-medium',
    cell: (item) => formatPrice(item.lineTotal),
  },
];

/** Автор записи истории: администратор или покупатель; без пользователя — гость или магазин. */
function HistoryAuthor({ entry }: { entry: AdminOrderHistoryEntryDto }) {
  if (!entry.author) {
    return (
      <span className="text-text-muted">
        {entry.fromStatus === null ? 'Покупатель без аккаунта' : 'Магазин'}
      </span>
    );
  }
  const role = USER_ROLE_LABELS[entry.author.role];
  return (
    <div className="flex flex-col">
      <span>{entry.author.name}</span>
      {/* у администратора из сида имя «Администратор» — тогда вместо роли email */}
      <span className="text-xs text-text-muted">
        {entry.author.name === role ? entry.author.email : role}
      </span>
    </div>
  );
}

/** «Заказ оформлен», «из «Новый»»; отметка оплаты статус не меняет */
function historyCaption(entry: AdminOrderHistoryEntryDto): string {
  if (entry.fromStatus === null) return 'Заказ оформлен';
  if (!entry.statusChanged) return 'статус не изменился';
  return `из «${ORDER_STATUS_LABELS[entry.fromStatus]}»`;
}

const HISTORY_COLUMNS: readonly DataTableColumn<AdminOrderHistoryEntryDto>[] = [
  {
    key: 'at',
    header: 'Когда',
    className: 'text-text-muted',
    cell: (entry) => formatShortDateTime(entry.at),
  },
  {
    key: 'status',
    header: 'Статус',
    cell: (entry) => (
      <div className="flex flex-col items-start gap-1">
        <OrderStatusBadge status={entry.toStatus} />
        <span className="text-xs text-text-muted">{historyCaption(entry)}</span>
      </div>
    ),
  },
  { key: 'author', header: 'Кто', cell: (entry) => <HistoryAuthor entry={entry} /> },
  {
    key: 'note',
    header: 'Комментарий',
    className: 'whitespace-normal',
    cell: (entry) => entry.note ?? <span className="text-text-muted">—</span>,
  },
];

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-text-muted">{term}</dt>
      <dd className="text-sm break-words">{children}</dd>
    </div>
  );
}

const LINK = 'text-link hover:underline focus-visible:outline-2 focus-visible:outline-ring';

/**
 * Детали заказа (TECH.md §4.11.3): позиции, суммы, комментарий, история статусов с автором
 * и временем, смена статуса по автомату и отметка «Оплачен».
 */
export default async function AdminOrderPage({ params }: PageProps<'/admin/orders/[id]'>) {
  const order = loadOrder((await params).id);
  if (!order) notFound();

  return (
    <>
      <Link
        href={ADMIN_ORDERS_PATH}
        className="mb-3 inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-ring"
      >
        <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
        Все заказы
      </Link>
      <AdminPageHeader
        title={`Заказ ${order.number}`}
        description={
          <span className="flex flex-wrap items-center gap-2">
            от {formatShortDateTime(order.createdAt)}
            <OrderStatusBadge status={order.status} />
          </span>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <AdminCard
            title="Состав заказа"
            description="Названия, размеры и цены — на момент оформления"
          >
            <DataTable
              caption={`Позиции заказа ${order.number}`}
              columns={ITEM_COLUMNS}
              rows={order.items}
              rowKey={(item) => item.id}
              empty="Позиций нет"
              tableClassName="min-w-[36rem]"
            />
            <OrderTotals
              totals={order.totals}
              detailed
              variant="plain"
              className="text-sm sm:ml-auto sm:w-72"
            />
          </AdminCard>

          <AdminCard
            title="История статусов"
            description="Смены статуса и отметки оплаты: кто и когда"
          >
            <DataTable
              caption={`История статусов заказа ${order.number}`}
              columns={HISTORY_COLUMNS}
              rows={order.history}
              rowKey={(entry) => entry.id}
              empty="Записей нет"
              tableClassName="min-w-[36rem]"
            />
          </AdminCard>
        </div>

        <div className="flex flex-col gap-6">
          <AdminCard title="Статус заказа">
            <OrderStatusControl
              key={order.status}
              orderId={order.id}
              nextStatuses={order.nextStatuses}
              paymentStatus={order.paymentStatus}
            />
          </AdminCard>

          <AdminCard title="Оплата">
            <dl className="flex flex-col gap-3">
              <Fact term="Способ">{PAYMENT_METHOD_LABELS[order.paymentMethod].label}</Fact>
              <Fact term="Статус">
                <PaymentStatusBadge status={order.paymentStatus} />
              </Fact>
            </dl>
            {order.canMarkPaid && <MarkPaidButton orderId={order.id} number={order.number} />}
          </AdminCard>

          <AdminCard title="Покупатель">
            <dl className="flex flex-col gap-3">
              <Fact term="Имя">{order.customerName}</Fact>
              <Fact term="Телефон">
                <a href={`tel:${order.customerPhone.replace(/[^\d+]/g, '')}`} className={LINK}>
                  {order.customerPhone}
                </a>
              </Fact>
              <Fact term="Email">
                <a href={`mailto:${order.customerEmail}`} className={LINK}>
                  {order.customerEmail}
                </a>
              </Fact>
              <Fact term="Аккаунт">
                {order.userId === null ? (
                  <span className="text-text-muted">Заказ без регистрации</span>
                ) : (
                  <Link href={adminUserPath(order.userId)} className={LINK}>
                    Карточка покупателя
                  </Link>
                )}
              </Fact>
            </dl>
          </AdminCard>

          <AdminCard title="Доставка">
            <dl className="flex flex-col gap-3">
              <Fact term="Способ">{DELIVERY_METHOD_LABELS[order.deliveryMethod]}</Fact>
              <Fact term="Адрес">{order.deliveryDescription}</Fact>
            </dl>
          </AdminCard>

          <AdminCard title="Комментарий покупателя">
            <p className="text-sm break-words whitespace-pre-line">
              {order.comment ?? <span className="text-text-muted">Нет комментария</span>}
            </p>
          </AdminCard>
        </div>
      </div>
    </>
  );
}
