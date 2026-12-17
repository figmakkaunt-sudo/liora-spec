'use client';

import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';

import { EmptyState } from '@/components/common/empty-state';
import { OvalButton } from '@/components/common/oval-button';
import { CartLine } from '@/components/shop/cart/cart-line';
import { OrderTotals } from '@/components/shop/order-totals';
import { Skeleton } from '@/components/ui/skeleton';
import { useCartRefresh } from '@/hooks/use-cart-refresh';
import { CATALOG_PATH, CHECKOUT_LINK } from '@/shared/constants/navigation';
import type { CartItem } from '@/shared/utils/stored-state';
import { countItems, summarizeCart } from '@/stores/cart-items';
import { useCartItems } from '@/stores/cart.store';

/** Страница корзины (TECH.md §4.5): позиции слева, итоги справа (на mobile — под списком). */
export function CartView() {
  const items = useCartItems();
  useCartRefresh(true);

  if (items === null) return <CartSkeleton />;

  if (items.length === 0) {
    return (
      <EmptyState
        title="Корзина пуста"
        description="Загляните в каталог — там много красивого"
        icon={<ShoppingBag strokeWidth={1.25} aria-hidden="true" />}
        action={<OvalButton href={CATALOG_PATH}>В каталог</OvalButton>}
      />
    );
  }

  return (
    <div className="mt-8 grid gap-10 lg:mt-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-start lg:gap-16">
      <section aria-label="Товары в корзине">
        <ul className="divide-y divide-border-subtle border-y border-border-subtle">
          {items.map((item) => (
            <li key={item.variantId}>
              <CartLine item={item} size="full" />
            </li>
          ))}
        </ul>
      </section>
      <OrderPanel items={items} />
    </div>
  );
}

function OrderPanel({ items }: { items: readonly CartItem[] }) {
  const summary = summarizeCart(items);
  const excluded = countItems(items) - summary.count;

  return (
    <aside
      aria-labelledby="cart-order-title"
      className="flex flex-col gap-6 border border-border p-5 lg:sticky lg:top-6 lg:p-8"
    >
      <h2 id="cart-order-title" className="font-display text-title lg:text-title-lg">
        Ваш заказ
      </h2>
      <OrderTotals totals={summary} detailed />
      <div className="flex flex-col gap-1 text-caption text-text-muted">
        <p>Стоимость доставки рассчитаем при оформлении заказа.</p>
        {excluded > 0 && <p>Недоступные товары не войдут в заказ.</p>}
      </div>
      <div className="flex flex-col items-start gap-4">
        {summary.count > 0 ? (
          <OvalButton href={CHECKOUT_LINK.href}>{CHECKOUT_LINK.label}</OvalButton>
        ) : (
          <OvalButton disabled>{CHECKOUT_LINK.label}</OvalButton>
        )}
        <Link
          href={CATALOG_PATH}
          className="py-1 text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          Продолжить покупки
        </Link>
      </div>
    </aside>
  );
}

function CartSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Загрузка корзины"
      className="mt-8 grid gap-10 lg:mt-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-16"
    >
      <div className="flex flex-col gap-6">
        {Array.from({ length: 2 }, (_, index) => (
          <div key={index} className="flex gap-4">
            <Skeleton className="size-24 rounded-none bg-surface-muted lg:size-28" />
            <div className="flex flex-1 flex-col gap-3 pt-1">
              <Skeleton className="h-4 w-3/4 bg-surface-muted" />
              <Skeleton className="h-4 w-1/4 bg-surface-muted" />
            </div>
          </div>
        ))}
      </div>
      <Skeleton className="h-64 rounded-none bg-surface-muted" />
    </div>
  );
}
