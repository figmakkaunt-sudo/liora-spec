import { z } from 'zod';

import { MAX_CART_LINES } from '@/shared/constants/cart';
import { entityId } from '@/shared/schemas/entity-id';

/** Позиция для сервера — только идентификаторы: цены и остатки сервер берёт из БД. */
export const cartLineRefSchema = z.object({ productId: entityId, variantId: entityId });
export type CartLineRef = z.infer<typeof cartLineRefSchema>;

/** Вход актуализации корзины (TECH.md §4.5). */
export const cartRefreshSchema = z.object({
  items: z.array(cartLineRefSchema).max(MAX_CART_LINES),
});
export type CartRefreshInput = z.infer<typeof cartRefreshSchema>;

// Позиция корзины в localStorage (CartItem) — в stored-state.ts, на Zod Mini: её читает клиент
