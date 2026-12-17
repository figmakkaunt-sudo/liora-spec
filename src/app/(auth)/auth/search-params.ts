import { emailSchema } from '@/shared/schemas/auth';

type Param = string | string[] | undefined;

/** Первое значение параметра URL, не длиннее 300 символов. */
export function stringParam(value: Param): string | undefined {
  const first = Array.isArray(value) ? value[0] : value;
  return first?.slice(0, 300);
}

/** Email из URL (страницы подтверждения и сброса); невалидный — null. */
export function emailParam(value: Param): string | null {
  const parsed = emailSchema.safeParse(stringParam(value) ?? '');
  return parsed.success ? parsed.data : null;
}

/** Ссылка на соседнюю страницу аутентификации с сохранением returnTo. */
export function authHref(path: string, returnTo: string | undefined): string {
  return returnTo ? `${path}?returnTo=${encodeURIComponent(returnTo)}` : path;
}
