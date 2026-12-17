'use server';

import { getServices } from '@/server/container';
import { createAction } from '@/server/core/action';
import { productIdsSchema } from '@/shared/schemas/product-ids';

/** Карточки товаров по списку id — для избранного и «недавно просмотренных» (TECH.md §4.4). */
export const getProductCardsAction = createAction({
  schema: productIdsSchema,
  auth: 'public',
  handler: ({ ids }) => getServices().products.listCardsByIds(ids),
});
