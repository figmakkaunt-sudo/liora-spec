import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { OvalButton } from '@/components/common/oval-button';
import { ScriptHeading } from '@/components/common/script-heading';
import { OrderTotals } from '@/components/shop/order-totals';
import { OrderFacts } from '@/components/shop/orders/order-facts';
import { OrderItems } from '@/components/shop/orders/order-items';
import { formatDate } from '@/lib/format-date';
import { getViewableOrder } from '@/server/orders';
import { getCurrentUser } from '@/server/session';
import { ACCOUNT_ORDERS_PATH, CATALOG_PATH, orderPaymentPath } from '@/shared/constants/navigation';

export const metadata: Metadata = {
  title: 'Заказ оформлен',
  robots: { index: false },
};

/**
 * Страница успеха (TECH.md §4.7): номер, итог, доставка и оплата. Доступ — тому, кто оформил
 * заказ в этой сессии (cookie last_order), или владельцу; остальным — 404.
 */
export default async function OrderSuccessPage({
  params,
}: PageProps<'/checkout/success/[number]'>) {
  const { number } = await params;
  const [order, user] = await Promise.all([getViewableOrder(number), getCurrentUser()]);
  if (!order) notFound();

  return (
    <div className="container-shop pt-6 pb-section lg:pt-10 lg:pb-section-lg">
      <div className="mx-auto flex max-w-2xl flex-col gap-8">
        <header className="flex flex-col gap-3 text-center">
          <ScriptHeading as="h1">Спасибо за заказ!</ScriptHeading>
          <p className="text-text-muted">
            Заказ <span className="text-text">{order.number}</span> от {formatDate(order.createdAt)}{' '}
            принят. Письмо с составом заказа отправили на {order.customerEmail}.
          </p>
        </header>

        {order.canPayOnline && (
          <div className="flex flex-col items-center gap-3 border border-border bg-surface-warm px-5 py-4 text-center">
            <p>Заказ ожидает онлайн-оплаты.</p>
            <OvalButton href={orderPaymentPath(order.number)}>Оплатить</OvalButton>
          </div>
        )}

        <section
          aria-labelledby="success-order-title"
          className="flex flex-col gap-6 border border-border p-5 lg:p-8"
        >
          <h2 id="success-order-title" className="font-display text-title font-medium">
            Заказ {order.number}
          </h2>
          <OrderFacts order={order} />
          <OrderItems items={order.items} />
          <OrderTotals totals={order.totals} detailed />
        </section>

        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center sm:gap-8">
          <OvalButton href={CATALOG_PATH}>Продолжить покупки</OvalButton>
          {user && (
            <Link
              href={ACCOUNT_ORDERS_PATH}
              className="py-1 text-link underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-ring"
            >
              Мои заказы
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
