/** Правила аутентификации (TECH.md §4.8, §9) — общие для форм, сервисов и тестов. */

export const VERIFICATION_PURPOSES = ['register', 'password_reset'] as const;
export type VerificationPurpose = (typeof VERIFICATION_PURPOSES)[number];

export const VERIFICATION_CODE_LENGTH = 6;
export const VERIFICATION_CODE_TTL_MINUTES = 10;
/** После пятой неверной попытки код аннулируется */
export const VERIFICATION_MAX_ATTEMPTS = 5;
/** Повторная отправка кода — не раньше чем через 60 секунд */
export const RESEND_COOLDOWN_SECONDS = 60;

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

/** Cookie сессии (TECH.md §4.8.5) — имя знают и сервер, и proxy */
export const SESSION_COOKIE_NAME = 'liora_session';
/** Скользящее продление: сессия продлевается, если до истечения меньше 15 дней */
export const SESSION_RENEW_BEFORE_DAYS = 15;

/** Куда вести после входа, если returnTo не задан */
export const DEFAULT_AFTER_LOGIN_PATH = '/account';
export const LOGIN_PATH = '/auth/login';
