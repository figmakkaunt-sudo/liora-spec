import 'server-only';

import { getServices } from '@/server/container';
import { userAgent, writeSessionCookie } from '@/server/modules/auth/session-cookie';

/**
 * Общий шаг входа, подтверждения email и сброса пароля: избранное гостя объединяется
 * с серверным (TECH.md §4.6), создаётся сессия, токен уходит в httpOnly-cookie.
 */
export async function startSession(
  userId: number,
  guestFavoriteIds: readonly number[] = [],
): Promise<void> {
  const services = getServices();
  if (guestFavoriteIds.length > 0) services.favorites.mergeGuest(userId, guestFavoriteIds);
  const { token } = services.sessions.create(userId, await userAgent());
  await writeSessionCookie(token, services.sessions.ttlSeconds);
}
