import 'server-only';

import { cookies } from 'next/headers';

import { getEnv } from '@/server/config/env';
import { LAST_ORDER_COOKIE_NAME } from '@/shared/constants/orders';

/*
 * Cookie last_order (TECH.md §4.7): страницы оплаты и успеха открываются тому, кто оформил
 * заказ в этой сессии браузера. Номер заказа последовательный и угадывается, поэтому рядом
 * с ним — случайный токен; в БД хранится только его SHA-256.
 */

const SEPARATOR = '.';

/** Сессионная cookie (без срока): живёт, пока открыт браузер. Только для страниц /checkout. */
export async function writeLastOrderCookie(number: string, token: string): Promise<void> {
  (await cookies()).set(LAST_ORDER_COOKIE_NAME, `${number}${SEPARATOR}${token}`, {
    httpOnly: true,
    sameSite: 'lax',
    secure: getEnv().NODE_ENV === 'production',
    path: '/checkout',
  });
}

/** Токен из cookie, если она выдана для этого номера заказа. */
export async function readLastOrderToken(number: string): Promise<string | null> {
  const value = (await cookies()).get(LAST_ORDER_COOKIE_NAME)?.value ?? '';
  const separator = value.indexOf(SEPARATOR);
  if (separator <= 0) return null;
  const token = value.slice(separator + 1);
  return value.slice(0, separator) === number && token ? token : null;
}
