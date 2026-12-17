import { z } from 'zod';

import { ORDER_STATUSES } from '@/shared/constants/orders';
import { entityId } from '@/shared/schemas/entity-id';

/** Комментарий к смене статуса виден только в админке, в истории заказа */
export const ORDER_STATUS_NOTE_MAX_LENGTH = 300;

/** Форма смены статуса на странице заказа (TECH.md §4.11.3): одна схема — форма и action. */
export const orderStatusFormSchema = z.object({
  status: z.enum(ORDER_STATUSES, 'Выберите новый статус'),
  note: z
    .string()
    .trim()
    .max(
      ORDER_STATUS_NOTE_MAX_LENGTH,
      `Комментарий — не длиннее ${String(ORDER_STATUS_NOTE_MAX_LENGTH)} символов`,
    )
    .transform((value) => value || null),
});
export type OrderStatusFormInput = z.input<typeof orderStatusFormSchema>;

export const changeOrderStatusSchema = z.object({ id: entityId, data: orderStatusFormSchema });

export const orderIdSchema = z.object({ id: entityId });
