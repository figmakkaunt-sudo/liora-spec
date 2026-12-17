'use server';

import { revalidatePath } from 'next/cache';

import { getServices } from '@/server/container';
import { createAction } from '@/server/core/action';
import { changeOrderStatusSchema, orderIdSchema } from '@/shared/schemas/admin-orders';

/*
 * Действия с заказами в админке (TECH.md §4.11.3): только администратор (createAction
 * auth: 'admin'), вход — через Zod. Допустимость перехода проверяет сервер (OrderStatusMachine).
 */

/** Отмена меняет остатки на витрине, статус виден в ЛК — сбрасываем клиентский кэш роутера. */
function revalidateAll(): void {
  revalidatePath('/', 'layout');
}

export const changeOrderStatusAction = createAction({
  schema: changeOrderStatusSchema,
  auth: 'admin',
  handler: async ({ id, data }, { actor }) => {
    const result = await getServices().adminOrders.changeStatus({
      orderId: id,
      to: data.status,
      note: data.note,
      actorId: actor.id,
    });
    revalidateAll();
    return result;
  },
});

export const markOrderPaidAction = createAction({
  schema: orderIdSchema,
  auth: 'admin',
  handler: ({ id }, { actor }) => {
    getServices().adminOrders.markPaid(id, actor.id);
    revalidateAll();
    return { id };
  },
});
