'use server';

import { getServices } from '@/server/container';
import { createAction } from '@/server/core/action';
import { cartRefreshSchema } from '@/shared/schemas/cart';

/** Актуализация корзины при открытии (TECH.md §4.5): цены, остатки, доступность позиций. */
export const refreshCartAction = createAction({
  schema: cartRefreshSchema,
  auth: 'public',
  handler: ({ items }) => getServices().cart.refresh(items),
});
