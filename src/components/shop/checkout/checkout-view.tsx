'use client';

import { ShoppingBag } from 'lucide-react';
import { useState } from 'react';

import { EmptyState } from '@/components/common/empty-state';
import { OvalButton } from '@/components/common/oval-button';
import {
  CheckoutForm,
  type CheckoutContactDefaults,
} from '@/components/shop/checkout/checkout-form';
import { Skeleton } from '@/components/ui/skeleton';
import { useCartRefresh } from '@/hooks/use-cart-refresh';
import { CART_LINK, CATALOG_PATH } from '@/shared/constants/navigation';
import { isPurchasable } from '@/stores/cart-items';
import { useCartItems } from '@/stores/cart.store';

type CheckoutViewProps = {
  defaults: CheckoutContactDefaults;
  signedIn: boolean;
};

/**
 * Чекаут (TECH.md §4.7): позиции — из корзины в localStorage, при открытии корзина
 * актуализируется (цены, остатки). В заказ идут только позиции, которые можно купить.
 */
export function CheckoutView({ defaults, signedIn }: CheckoutViewProps) {
  const items = useCartItems();
  useCartRefresh(true);
  const [placed, setPlaced] = useState(false);

  // заказ создан, корзина уже пуста — до перехода не показываем «Корзина пуста»
  if (placed) {
    return (
      <p role="status" className="mt-8 text-text-muted lg:mt-10">
        Заказ оформлен — открываем страницу заказа…
      </p>
    );
  }
  if (items === null) return <CheckoutSkeleton />;

  const lines = items.filter(isPurchasable);
  if (lines.length === 0) {
    return items.length === 0 ? (
      <EmptyState
        title="Корзина пуста"
        description="Добавьте украшения в корзину, чтобы оформить заказ"
        icon={<ShoppingBag strokeWidth={1.25} aria-hidden="true" />}
        action={<OvalButton href={CATALOG_PATH}>В каталог</OvalButton>}
      />
    ) : (
      <EmptyState
        title="Нечего оформить"
        description="Товаров из корзины сейчас нет в продаже"
        icon={<ShoppingBag strokeWidth={1.25} aria-hidden="true" />}
        action={<OvalButton href={CART_LINK.href}>В корзину</OvalButton>}
      />
    );
  }

  return (
    <CheckoutForm
      lines={lines}
      hasExcluded={lines.length < items.length}
      defaults={defaults}
      signedIn={signedIn}
      onPlaced={() => {
        setPlaced(true);
      }}
    />
  );
}

function CheckoutSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Загрузка корзины"
      className="mt-8 grid gap-12 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-x-20 xl:gap-x-28"
    >
      <Skeleton className="h-56 rounded-none bg-surface-muted lg:col-start-2 lg:row-start-1" />
      <div className="flex max-w-lg flex-col gap-4 lg:col-start-1 lg:row-start-1">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-11 rounded-none bg-surface-muted" />
        ))}
      </div>
    </div>
  );
}
