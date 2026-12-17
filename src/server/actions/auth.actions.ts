'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';

import { startSession } from '@/server/actions/session-start';
import { getServices } from '@/server/container';
import { createAction } from '@/server/core/action';
import {
  clearSessionCookie,
  clientIp,
  readSessionToken,
} from '@/server/modules/auth/session-cookie';
import { RESEND_COOLDOWN_SECONDS } from '@/shared/constants/auth';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendCodeSchema,
  resetPasswordSchema,
  sessionStartExtras,
  verifyEmailSchema,
} from '@/shared/schemas/auth';
import { safeReturnTo } from '@/shared/utils/return-to';

const returnToField = z.object({ returnTo: z.string().max(300).optional() });

function withReturnTo(path: string, email: string, returnTo: string | undefined): string {
  const params = new URLSearchParams({ email });
  if (returnTo) params.set('returnTo', safeReturnTo(returnTo));
  return `${path}?${params.toString()}`;
}

/** Регистрация (TECH.md §4.8.1) → письмо с кодом → страница подтверждения. */
export const registerAction = createAction({
  schema: registerSchema.and(returnToField),
  auth: 'public',
  handler: async ({ firstName, email, password, returnTo }) => {
    await getServices().auth.register({ firstName, email, password });
    redirect(withReturnTo('/auth/verify', email, returnTo));
  },
});

/** Подтверждение email кодом (§4.8.2): аккаунт активен, пользователь сразу вошёл. */
export const verifyEmailAction = createAction({
  schema: verifyEmailSchema.and(sessionStartExtras),
  auth: 'public',
  handler: async ({ email, code, guestFavoriteIds, returnTo }) => {
    const user = getServices().auth.verifyEmail(email, code);
    await startSession(user.id, guestFavoriteIds);
    redirect(safeReturnTo(returnTo));
  },
});

/** «Отправить код повторно» — не раньше чем через 60 секунд (проверка и на сервере). */
export const resendCodeAction = createAction({
  schema: resendCodeSchema,
  auth: 'public',
  handler: async ({ email }) => {
    await getServices().auth.resendRegistrationCode(email);
    return { cooldownSeconds: RESEND_COOLDOWN_SECONDS };
  },
});

/** Со страницы входа для неподтверждённого email: код (если пауза прошла) → подтверждение. */
export const continueVerificationAction = createAction({
  schema: resendCodeSchema.and(returnToField),
  auth: 'public',
  handler: async ({ email, returnTo }) => {
    await getServices().auth.sendRegistrationCodeIfDue(email);
    redirect(withReturnTo('/auth/verify', email, returnTo));
  },
});

/** Вход (§4.8.3); неподтверждённый email — форма предлагает отправить код. */
export const loginAction = createAction({
  schema: loginSchema.and(sessionStartExtras),
  auth: 'public',
  handler: async ({ email, password, guestFavoriteIds, returnTo }) => {
    const result = await getServices().auth.login({ email, password }, { ip: await clientIp() });
    if (result.status === 'email_not_verified') return result;
    await startSession(result.user.id, guestFavoriteIds);
    redirect(safeReturnTo(returnTo));
  },
});

/** Выход: сессия удаляется из БД, cookie — из браузера (§4.8.5). */
export const logoutAction = createAction({
  schema: z.undefined(),
  auth: 'public',
  handler: async () => {
    const token = await readSessionToken();
    if (token) getServices().sessions.revoke(token);
    await clearSessionCookie();
    redirect('/');
  },
});

/** «Забыли пароль?» — ответ одинаковый, есть аккаунт или нет (§4.8.4, §9.13). */
export const forgotPasswordAction = createAction({
  schema: forgotPasswordSchema.and(returnToField),
  auth: 'public',
  handler: async ({ email, returnTo }) => {
    await getServices().auth.requestPasswordReset(email);
    redirect(withReturnTo('/auth/reset', email, returnTo));
  },
});

/** Повторный код на странице сброса пароля — тоже без раскрытия наличия аккаунта. */
export const resendResetCodeAction = createAction({
  schema: forgotPasswordSchema,
  auth: 'public',
  handler: async ({ email }) => {
    await getServices().auth.requestPasswordReset(email);
    return { cooldownSeconds: RESEND_COOLDOWN_SECONDS };
  },
});

/** Новый пароль по коду; прочие сессии удалены, текущему устройству — новая сессия. */
export const resetPasswordAction = createAction({
  schema: resetPasswordSchema.and(sessionStartExtras),
  auth: 'public',
  handler: async ({ email, code, password, guestFavoriteIds, returnTo }) => {
    const user = await getServices().auth.resetPassword({ email, code, password });
    await startSession(user.id, guestFavoriteIds);
    redirect(safeReturnTo(returnTo));
  },
});
