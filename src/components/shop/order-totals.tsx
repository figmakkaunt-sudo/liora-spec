import { formatPrice } from '@/lib/format-price';
import { cn } from '@/lib/utils';

/** Суммы в копейках: итоги корзины (без доставки) или заказа (с доставкой). */
export type TotalsValues = {
  subtotal: number;
  discount: number;
  total: number;
  /** undefined — доставка ещё не выбрана (корзина): строки нет */
  deliveryCost?: number;
};

type OrderTotalsProps = {
  totals: TotalsValues;
  /** Подробно: сумма, скидка, доставка; кратко (мини-корзина) — только итог */
  detailed?: boolean;
  /** brand — шрифт витрины у «Итого»; plain — стиль shadcn для админки */
  variant?: 'brand' | 'plain';
  className?: string;
};

const ROW = 'flex items-baseline justify-between gap-4';

/** Итоги по правилам расчёта заказа (TECH.md §4.7): корзина, чекаут, страницы заказа, админка. */
export function OrderTotals({
  totals,
  detailed = false,
  variant = 'brand',
  className,
}: OrderTotalsProps) {
  const totalText =
    variant === 'brand' ? 'font-display text-price lg:text-price-lg' : 'text-base font-medium';
  return (
    <dl className={cn('flex flex-col gap-2', className)}>
      {detailed && (
        <>
          <div className={ROW}>
            <dt>Сумма заказа</dt>
            <dd className="whitespace-nowrap">{formatPrice(totals.subtotal)}</dd>
          </div>
          {totals.discount > 0 && (
            <div className={ROW}>
              <dt>Скидка</dt>
              <dd className="whitespace-nowrap text-danger">− {formatPrice(totals.discount)}</dd>
            </div>
          )}
          {totals.deliveryCost !== undefined && (
            <div className={ROW}>
              <dt>Стоимость доставки</dt>
              <dd className="whitespace-nowrap">
                {totals.deliveryCost === 0 ? 'Бесплатно' : formatPrice(totals.deliveryCost)}
              </dd>
            </div>
          )}
        </>
      )}
      <div className={cn(ROW, detailed && 'mt-2 border-t border-border pt-4')}>
        <dt className={totalText}>Итого</dt>
        <dd className={`${totalText} font-medium whitespace-nowrap`}>
          {formatPrice(totals.total)}
        </dd>
      </div>
    </dl>
  );
}
