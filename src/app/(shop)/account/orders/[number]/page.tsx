import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { OvalButton } from '@/components/common/oval-button';
import { OrderTotals } from '@/components/shop/order-totals';
import { OrderFacts } from '@/components/shop/orders/order-facts';
import { OrderItems } from '@/components/shop/orders/order-items';
import { OrderStatusBadge } from '@/components/common/order-status-badge';
import { formatDate, formatDateTime } from '@/lib/format-date';
import { getServices } from '@/server/container';
import { requireUser } from '@/server/session';
import { ORDER_STATUS_LABELS } from '@/shared/constants/labels';
import { ACCOUNT_ORDERS_PATH, orderPaymentPath } from '@/shared/constants/navigation';
import { orderNumberSchema } from '@/shared/schemas/checkout';

export async function generateMetadata({
  params,
}: PageProps<'/account/orders/[number]'>): Promise<Metadata> {
  const { number } = await params;
  return { title: `Заказ ${number}` };
}

/** Детали заказа (TECH.md §4.9): позиции, суммы, доставка, оплата, история статусов. */
export default async function AccountOrderPage({ params }: PageProps<'/account/orders/[number]'>) {
  const { number } = await params;
  const user = await requireUser();
  const parsed = orderNumberSchema.safeParse(number);
  // чужой заказ неотличим от несуществующего (TECH.md §9.4)
  const order = parsed.success
    ? getServices().orders.getForViewer(parsed.data, { userId: user.id, accessToken: null })
    : null;
  if (!order) notFound();

  return (
    <section aria-labelledby="order-title" className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Link
          href={ACCOUNT_ORDERS_PATH}
          className="inline-flex items-center gap-1.5 self-start py-1 text-caption text-link hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft size={14} strokeWidth={1.25} aria-hidden="true" />
          Мои заказы
        </Link>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h2 id="order-title" className="font-display text-title lg:text-title-lg">
            Заказ {order.number}
          </h2>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="text-caption text-text-muted">от {formatDate(order.createdAt)}</p>
      </div>

      {order.canPayOnline && (
        <div className="flex flex-col items-start gap-3 border border-border bg-surface-warm px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p>Заказ ожидает онлайн-оплаты.</p>
          <OvalButton href={orderPaymentPath(order.number)}>Оплатить</OvalButton>
        </div>
      )}

      <OrderFacts order={order} />

      <div className="flex flex-col gap-5">
        <h3 className="font-display text-price font-medium lg:text-price-lg">Состав заказа</h3>
        <OrderItems items={order.items} />
        <OrderTotals totals={order.totals} detailed className="sm:ml-auto sm:w-80" />
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="font-display text-price font-medium lg:text-price-lg">История заказа</h3>
        <ol className="flex flex-col gap-3 border-l border-border pl-5">
          {order.history.map((entry) => (
            <li key={entry.id} className="relative flex flex-col gap-0.5">
              <span
                aria-hidden="true"
                className="absolute top-1.5 -left-[1.4375rem] size-2 rounded-pill bg-accent-strong"
              />
              <span>{ORDER_STATUS_LABELS[entry.status]}</span>
              <span className="text-caption text-text-muted">{formatDateTime(entry.at)}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
