import { DEFAULT_AFTER_LOGIN_PATH } from '@/shared/constants/auth';

const MAX_LENGTH = 300;

/**
 * Куда вернуть пользователя после входа. Только путь на этом сайте: «//evil.example»,
 * «https://…», «/\\evil» и страницы /auth/* (петля) заменяются на ЛК — защита от open redirect.
 */
export function safeReturnTo(value: unknown): string {
  if (typeof value !== 'string' || value.length === 0 || value.length > MAX_LENGTH) {
    return DEFAULT_AFTER_LOGIN_PATH;
  }
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return DEFAULT_AFTER_LOGIN_PATH;
  }
  // управляющие символы и пробелы в начале URL браузеры трактуют непредсказуемо
  if (/[\u0000-\u001f\u007f]/.test(value)) return DEFAULT_AFTER_LOGIN_PATH;
  if (value === '/auth' || value.startsWith('/auth/') || value.startsWith('/auth?')) {
    return DEFAULT_AFTER_LOGIN_PATH;
  }
  return value;
}
