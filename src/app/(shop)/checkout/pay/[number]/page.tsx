import { CreditCard } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { ScriptHeading } from '@/components/common/script-heading';
import { PayDemoButton } from '@/components/shop/checkout/pay-demo-button';
import { formatPrice } from '@/lib/format-price';
import { getViewableOrder } from '@/server/orders';
import { orderSuccessPath } from '@/shared/constants/navigation';

export const metadata: Metadata = {
  title: 'Оплата заказа',
  robots: { index: false },
};

/**
 * Имитация онлайн-оплаты (TECH.md §4.7, §1.4): реального эквайринга нет, кнопка
 * «Оплатить (демо)» ставит заказу «Оплачен». Оплаченный заказ — сразу на страницу успеха.
 */
export default async function OrderPaymentPage({ params }: PageProps<'/checkout/pay/[number]'>) {
  const { number } = await params;
  const order = await getViewableOrder(number);
  if (!order) notFound();
  if (!order.canPayOnline) redirect(orderSuccessPath(order.number));

  return (
    <div className="container-shop pt-6 pb-section lg:pt-10 lg:pb-section-lg">
      <div className="mx-auto flex max-w-md flex-col gap-8">
        <header className="flex flex-col gap-3 text-center">
          <ScriptHeading as="h1">Оплата заказа</ScriptHeading>
          <p className="text-text-muted">Заказ {order.number}</p>
        </header>

        <section
          aria-labelledby="payment-amount"
          className="flex flex-col gap-6 border border-border p-6 lg:p-8"
        >
          <div className="flex items-baseline justify-between gap-4">
            <span id="payment-amount">К оплате</span>
            <span className="font-display text-price font-medium lg:text-price-lg">
              {formatPrice(order.totals.total)}
            </span>
          </div>
          <div className="flex items-start gap-3 bg-surface-warm px-4 py-3 text-caption">
            <CreditCard
              size={18}
              strokeWidth={1.25}
              aria-hidden="true"
              className="mt-px shrink-0 text-text-muted"
            />
            <p>
              Демонстрационная оплата: данные карты не нужны, деньги не списываются. Кнопка отметит
              заказ оплаченным.
            </p>
          </div>
          <PayDemoButton number={order.number} />
        </section>

        <Link
          href={orderSuccessPath(order.number)}
          className="self-center py-1 text-link underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          Оплатить позже
        </Link>
      </div>
    </div>
  );
}
