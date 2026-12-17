import 'server-only';

import { getServices } from '@/server/container';
import { readLastOrderToken } from '@/server/modules/orders/last-order-cookie';
import type { OrderViewer } from '@/server/modules/orders/order.service';
import { getCurrentUser } from '@/server/session';
import type { OrderDetailsDto } from '@/shared/dto/order.dto';
import { orderNumberSchema } from '@/shared/schemas/checkout';

/*
 * Точка входа UI к заказу по номеру из URL (рядом с session.ts: UI не импортирует
 * src/server/modules). Заказ видят владелец и гость с cookie last_order этого заказа.
 */

/** Кто смотрит заказ: пользователь сессии и/или токен из cookie для этого номера. */
export async function orderViewer(number: string, userId?: number | null): Promise<OrderViewer> {
  return {
    userId: userId === undefined ? ((await getCurrentUser())?.id ?? null) : userId,
    accessToken: await readLastOrderToken(number),
  };
}

/** Заказ для страниц оплаты и успеха; null — нет заказа или нет доступа (одинаково для UI). */
export async function getViewableOrder(rawNumber: string): Promise<OrderDetailsDto | null> {
  const parsed = orderNumberSchema.safeParse(rawNumber);
  if (!parsed.success) return null;
  return getServices().orders.getForViewer(parsed.data, await orderViewer(parsed.data));
}
