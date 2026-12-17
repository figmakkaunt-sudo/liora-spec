import { ChevronRight, Package } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { EmptyState } from '@/components/common/empty-state';
import { OvalButton } from '@/components/common/oval-button';
import { OrderStatusBadge } from '@/components/common/order-status-badge';
import { formatDate } from '@/lib/format-date';
import { formatPrice } from '@/lib/format-price';
import { ITEM_FORMS, pluralize } from '@/lib/pluralize';
import { getServices } from '@/server/container';
import { requireUser } from '@/server/session';
import { PAYMENT_STATUS_LABELS } from '@/shared/constants/labels';
import { CATALOG_PATH, accountOrderPath } from '@/shared/constants/navigation';

export const metadata: Metadata = { title: 'Мои заказы' };

/** «Мои заказы» (TECH.md §4.9): номер, дата, статус, сумма; клик — детали заказа. */
export default async function OrdersPage() {
  const user = await requireUser();
  const orders = getServices().orders.listForUser(user.id);

  return (
    <section aria-labelledby="orders-title">
      <h2 id="orders-title" className="font-display text-title lg:text-title-lg">
        Мои заказы
      </h2>
      {orders.length === 0 ? (
        <EmptyState
          title="Заказов пока нет"
          description="Здесь появятся оформленные заказы и их статусы"
          icon={<Package strokeWidth={1.25} aria-hidden="true" />}
          action={<OvalButton href={CATALOG_PATH}>В каталог</OvalButton>}
          className="items-start py-10 text-left lg:py-12"
        />
      ) : (
        <ul className="mt-6 divide-y divide-border-subtle border-y border-border-subtle">
          {orders.map((order) => (
            <li key={order.number}>
              <Link
                href={accountOrderPath(order.number)}
                className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-4 transition-colors hover:bg-surface-warm focus-visible:outline-2 focus-visible:outline-ring sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:px-3"
              >
                <span className="flex flex-col gap-0.5">
                  <span className="group-hover:text-link">{order.number}</span>
                  <span className="text-caption text-text-muted">
                    {formatDate(order.createdAt)} · {order.itemsCount}{' '}
                    {pluralize(order.itemsCount, ITEM_FORMS)} ·{' '}
                    {PAYMENT_STATUS_LABELS[order.paymentStatus].toLowerCase()}
                  </span>
                </span>
                <OrderStatusBadge
                  status={order.status}
                  className="col-start-1 row-start-2 justify-self-start sm:col-start-auto sm:row-start-auto"
                />
                <span className="row-span-2 font-display text-price font-medium whitespace-nowrap sm:row-span-1">
                  {formatPrice(order.total)}
                </span>
                <ChevronRight
                  size={18}
                  strokeWidth={1.25}
                  aria-hidden="true"
                  className="hidden text-text-muted sm:block"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
