import type { CartLineStateDto } from '@/shared/dto/cart.dto';
import type { CartRefreshInput } from '@/shared/schemas/cart';
import type { ActionResult } from '@/shared/types/action-result';
import type { CartRefreshChanges } from '@/stores/cart-items';
import { useCartStore } from '@/stores/cart.store';

/** Запрос актуализации — server action refreshCartAction (в тестах — подмена). */
export type CartRefreshRequest = (
  input: CartRefreshInput,
) => Promise<ActionResult<readonly CartLineStateDto[]>>;

/**
 * Один цикл актуализации корзины (TECH.md §4.5): позиции → сервер → применение ответа.
 * null — корзина пуста, запрос не удался или отменён; корзина тогда не меняется.
 */
export async function refreshCart(
  request: CartRefreshRequest,
  isCancelled: () => boolean = () => false,
): Promise<CartRefreshChanges | null> {
  const { items } = useCartStore.getState();
  if (items.length === 0) return null;
  try {
    const result = await request({
      items: items.map(({ productId, variantId }) => ({ productId, variantId })),
    });
    if (isCancelled() || !result.ok) return null;
    return useCartStore.getState().applyRefresh(result.data);
  } catch {
    // сеть недоступна — остаётся кэш; заказ всё равно проверит сервер
    return null;
  }
}
