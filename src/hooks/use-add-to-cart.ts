import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { toast } from '@/lib/toast';

import { MAX_CART_LINE_QUANTITY, MAX_CART_LINES } from '@/shared/constants/cart';
import { CART_LINK } from '@/shared/constants/navigation';
import type { ProductSizeDto } from '@/shared/dto/catalog.dto';
import { toCartItemData, type CartProductInfo } from '@/stores/cart-items';
import { cartActions } from '@/stores/cart.store';

// один id — повторные клики заменяют тост, а не складывают стопку
const TOAST_ID = 'cart-add';

/**
 * Кладёт вариант товара в корзину и сообщает результат тостом
 * «Добавлено в корзину» с кнопкой «Перейти в корзину» (TECH.md §4.3.3, §4.4).
 */
export function useAddToCart() {
  const router = useRouter();

  return useCallback(
    (product: CartProductInfo, variant: ProductSizeDto) => {
      const result = cartActions.add(toCartItemData(product, variant));
      switch (result.status) {
        case 'added':
          toast.success('Добавлено в корзину', {
            id: TOAST_ID,
            description: variant.size === null ? product.name : `${product.name}, ${variant.label}`,
            action: {
              label: 'Перейти в корзину',
              onClick: () => {
                router.push(CART_LINK.href);
              },
            },
          });
          break;
        case 'limit':
          toast.info('Больше добавить нельзя', {
            id: TOAST_ID,
            description:
              result.max < MAX_CART_LINE_QUANTITY
                ? `В наличии только ${String(result.max)} шт.`
                : `Не больше ${String(MAX_CART_LINE_QUANTITY)} шт. одного товара`,
          });
          break;
        case 'out_of_stock':
          toast.error('Нет в наличии', { id: TOAST_ID, description: product.name });
          break;
        case 'cart_full':
          toast.error(`В корзине уже ${String(MAX_CART_LINES)} позиций`, {
            id: TOAST_ID,
            description: 'Оформите заказ или удалите что-нибудь из корзины',
          });
          break;
      }
    },
    [router],
  );
}
