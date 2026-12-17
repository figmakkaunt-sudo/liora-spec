import { toast } from '@/lib/toast';

import { formatPrice } from '@/lib/format-price';
import type { CartRefreshChanges } from '@/stores/cart-items';

/**
 * Тосты по итогам актуализации корзины. changes содержит только новые изменения,
 * поэтому повторное открытие корзины тостов не повторяет.
 */
export function notifyCartChanges(changes: CartRefreshChanges): void {
  if (changes.priceChanged.length > 0) {
    toast.info('Цена изменилась', {
      description: changes.priceChanged
        .map(({ name, from, to }) => `${name}: ${formatPrice(from)} → ${formatPrice(to)}`)
        .join('; '),
    });
  }
  if (changes.becameUnavailable.length > 0) {
    toast.warning('Часть товаров недоступна', {
      description: `${changes.becameUnavailable.join(', ')} — отмечены в корзине и не войдут в заказ`,
    });
  }
  if (changes.quantityReduced.length > 0) {
    toast.info('Количество уменьшено по остатку', {
      description: changes.quantityReduced
        .map(({ name, quantity }) => `${name}: ${String(quantity)} шт.`)
        .join('; '),
    });
  }
}
