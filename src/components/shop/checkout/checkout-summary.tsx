import Image from 'next/image';
import Link from 'next/link';

import { ImagePlaceholder } from '@/components/common/image-placeholder';
import { OrderTotals } from '@/components/shop/order-totals';
import { formatPrice } from '@/lib/format-price';
import { CART_LINK } from '@/shared/constants/navigation';
import { FREE_DELIVERY_THRESHOLD } from '@/shared/constants/orders';
import type { OrderTotals as Totals } from '@/shared/pricing/calculate-order-totals';
import type { CartItem } from '@/shared/utils/stored-state';

type CheckoutSummaryProps = {
  /** Позиции, которые войдут в заказ */
  lines: readonly CartItem[];
  totals: Totals;
  /** В корзине есть недоступные позиции — они в заказ не попадут */
  hasExcluded: boolean;
  className?: string;
};

/**
 * «Ваши покупки» (TECH.md §4.7): позиции и предварительный расчёт той же функцией,
 * что на сервере. Окончательные суммы считает сервер по ценам из БД.
 */
export function CheckoutSummary({ lines, totals, hasExcluded, className }: CheckoutSummaryProps) {
  const toFreeDelivery = FREE_DELIVERY_THRESHOLD - (totals.subtotal - totals.discount);

  return (
    <section aria-labelledby="checkout-summary-title" className={className}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="checkout-summary-title" className="font-display text-title font-medium">
          Ваши покупки
        </h2>
        <Link
          href={CART_LINK.href}
          className="text-caption whitespace-nowrap text-link underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          Редактировать заказ
        </Link>
      </div>

      <ul className="mt-5 flex flex-col gap-5">
        {lines.map((line) => (
          <li key={line.variantId} className="flex gap-4">
            <div className="relative size-16 shrink-0 overflow-hidden bg-surface-muted lg:size-18">
              {line.imageSrc ? (
                <Image
                  src={line.imageSrc}
                  alt=""
                  fill
                  sizes="72px"
                  loading="eager"
                  className="object-cover"
                />
              ) : (
                <ImagePlaceholder />
              )}
            </div>
            <div className="flex min-w-0 flex-1 justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="line-clamp-2 leading-snug">{line.name}</p>
                {line.sizeLabel && <p className="text-caption">Размер: {line.sizeLabel}</p>}
                {line.sku && <p className="text-caption text-text-muted">Артикул: {line.sku}</p>}
                {line.quantity > 1 && (
                  <p className="text-caption text-text-muted">
                    {line.quantity} × {formatPrice(line.price)}
                  </p>
                )}
              </div>
              <p className="font-display text-price font-medium whitespace-nowrap">
                {formatPrice(line.price * line.quantity)}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <OrderTotals totals={totals} detailed className="mt-6 border-t border-border pt-5" />

      <div className="mt-3 flex flex-col gap-1 text-caption text-text-muted">
        {totals.deliveryCost > 0 && toFreeDelivery > 0 && (
          <p>До бесплатной доставки — {formatPrice(toFreeDelivery)}</p>
        )}
        {hasExcluded && <p>Недоступные товары из корзины не войдут в заказ.</p>}
      </div>
    </section>
  );
}
