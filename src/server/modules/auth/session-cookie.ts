import 'server-only';

import { cookies, headers } from 'next/headers';

import { getEnv } from '@/server/config/env';
import { SESSION_COOKIE_NAME } from '@/shared/constants/auth';
import { REQUEST_PATH_HEADER, sessionCookieOptions } from '@/shared/utils/session-cookie';

/*
 * Работа с запросом Next: cookie сессии, IP, User-Agent. Сервисы о cookie не знают —
 * сюда обращаются только server actions, proxy и точка входа src/server/session.ts.
 */

export async function readSessionToken(): Promise<string | null> {
  return (await cookies()).get(SESSION_COOKIE_NAME)?.value ?? null;
}

/** Только в server action / route handler: в Server Component cookie менять нельзя. */
export async function writeSessionCookie(token: string, maxAgeSeconds: number): Promise<void> {
  (await cookies()).set(
    SESSION_COOKIE_NAME,
    token,
    sessionCookieOptions(maxAgeSeconds, getEnv().NODE_ENV === 'production'),
  );
}

export async function clearSessionCookie(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE_NAME);
}

/** IP для лимита попыток входа: первый адрес X-Forwarded-For, иначе X-Real-IP. */
export async function clientIp(): Promise<string> {
  const list = await headers();
  const forwarded = list.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || list.get('x-real-ip') || 'unknown';
}

export async function userAgent(): Promise<string | null> {
  return (await headers()).get('user-agent')?.slice(0, 300) ?? null;
}

/** Путь текущей страницы — proxy кладёт его в заголовок запроса. */
export async function requestPath(): Promise<string | null> {
  return (await headers()).get(REQUEST_PATH_HEADER);
}
