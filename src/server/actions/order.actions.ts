'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';

import { getServices } from '@/server/container';
import { createAction } from '@/server/core/action';
import { clientIp } from '@/server/modules/auth/session-cookie';
import { writeLastOrderCookie } from '@/server/modules/orders/last-order-cookie';
import { orderViewer } from '@/server/orders';
import { orderSuccessPath } from '@/shared/constants/navigation';
import type { PlacedOrderDto } from '@/shared/dto/order.dto';
import { checkoutSchema, orderNumberSchema } from '@/shared/schemas/checkout';

/**
 * Оформление заказа (TECH.md §4.7). Суммы считает сервер по ценам из БД; гостю — cookie
 * last_order для страниц оплаты и успеха. Корзину очищает клиент, получив ответ.
 */
export const createOrderAction = createAction({
  schema: checkoutSchema,
  auth: 'public',
  handler: async (input, { actor }): Promise<PlacedOrderDto> => {
    const placed = await getServices().orders.createOrder(input, {
      userId: actor?.id ?? null,
      ip: await clientIp(),
    });
    await writeLastOrderCookie(placed.number, placed.accessToken);
    return { number: placed.number, nextPath: placed.nextPath };
  },
});

/** «Оплатить (демо)»: payment_status = 'paid' → страница успеха. */
export const payOrderDemoAction = createAction({
  schema: z.object({ number: orderNumberSchema }),
  auth: 'public',
  handler: async ({ number }, { actor }) => {
    getServices().orders.payDemo(number, await orderViewer(number, actor?.id ?? null));
    redirect(orderSuccessPath(number));
  },
});
