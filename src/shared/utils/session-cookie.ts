/** Параметры cookie сессии (TECH.md §4.8.5) — одни для сервера и для proxy. */
export function sessionCookieOptions(maxAgeSeconds: number, secure: boolean) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: maxAgeSeconds,
  } as const;
}

/** Срок жизни сессии по умолчанию, если SESSION_TTL_DAYS не задан */
export const DEFAULT_SESSION_TTL_DAYS = 30;

/** Заголовок, через который proxy передаёт серверным компонентам путь запроса (для returnTo) */
export const REQUEST_PATH_HEADER = 'x-liora-path';
