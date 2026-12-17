import 'server-only';

import { redirect } from 'next/navigation';
import { cache } from 'react';

import { getServices } from '@/server/container';
import { readSessionToken, requestPath } from '@/server/modules/auth/session-cookie';
import { DEFAULT_AFTER_LOGIN_PATH, LOGIN_PATH } from '@/shared/constants/auth';
import type { SessionUserDto } from '@/shared/dto/user.dto';
import { safeReturnTo } from '@/shared/utils/return-to';

/*
 * Точка входа UI к текущему пользователю (TECH.md §5.3.6). Лежит рядом с container.ts:
 * UI не импортирует src/server/modules напрямую (правило ESLint).
 */

/** Пользователь по cookie сессии; один запрос к БД на рендер (React.cache). */
export const getCurrentUser = cache(async (): Promise<SessionUserDto | null> => {
  const token = await readSessionToken();
  return token ? getServices().sessions.validate(token) : null;
});

/** Адрес входа с возвратом на текущую страницу. */
export async function loginUrl(): Promise<string> {
  const path = await requestPath();
  const returnTo = path ? safeReturnTo(path) : DEFAULT_AFTER_LOGIN_PATH;
  return `${LOGIN_PATH}?returnTo=${encodeURIComponent(returnTo)}`;
}

/** Только для авторизованных: гостя — на вход с returnTo. */
export async function requireUser(): Promise<SessionUserDto> {
  const user = await getCurrentUser();
  if (!user) redirect(await loginUrl());
  return user;
}

/** Только для администратора: гостя — на вход, покупателя — на главную (TECH.md §9.4). */
export async function requireAdmin(): Promise<SessionUserDto> {
  const user = await requireUser();
  if (user.role !== 'admin') redirect('/');
  return user;
}

/** Страницы входа и регистрации авторизованному не нужны — сразу в ЛК. */
export async function redirectIfSignedIn(): Promise<void> {
  if (await getCurrentUser()) redirect(DEFAULT_AFTER_LOGIN_PATH);
}
