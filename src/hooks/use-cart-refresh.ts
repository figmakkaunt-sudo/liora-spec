import { useEffect } from 'react';

import { useHydrated } from '@/hooks/use-hydrated';
import { notifyCartChanges } from '@/lib/cart-notifications';
import { refreshCartAction } from '@/server/actions/cart.actions';
import { refreshCart } from '@/stores/cart-refresh';

/**
 * Актуализация корзины при открытии мини-корзины, страницы корзины и (на этапе 6) чекаута
 * (TECH.md §4.5): свежие цены и остатки, недоступные позиции помечаются, тосты — об изменениях.
 * Пока ответа нет, корзина показывает кэш из localStorage.
 */
export function useCartRefresh(active: boolean): void {
  const hydrated = useHydrated();

  useEffect(() => {
    if (!active || !hydrated) return;
    let cancelled = false;
    void refreshCart(refreshCartAction, () => cancelled).then((changes) => {
      if (changes) notifyCartChanges(changes);
    });
    return () => {
      cancelled = true;
    };
  }, [active, hydrated]);
}
