import { z } from 'zod';

import { PRODUCT_IDS_LIMIT } from '@/shared/constants/catalog';

export const productIdSchema = z.number().int().positive();

/** Список id товаров для загрузки карточек. */
export const productIdsSchema = z.object({
  ids: z.array(productIdSchema).max(PRODUCT_IDS_LIMIT),
});
export type ProductIdsInput = z.infer<typeof productIdsSchema>;
