import 'server-only';

import type { ActionError, ErrorCode } from '@/shared/types/action-result';

/**
 * Метка AppError в глобальном реестре символов. Next собирает route handlers и страницы в разные
 * слои, и у каждого своя копия этого модуля: instanceof AppError между ними ложен, метка — нет.
 */
const APP_ERROR = Symbol.for('liora.app-error');

/** Ожидаемая ошибка бизнес-логики: её сообщение можно показать пользователю. */
export abstract class AppError extends Error {
  abstract readonly code: ErrorCode;
  readonly [APP_ERROR] = true;

  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = new.target.name;
  }

  toActionError(): ActionError {
    return { code: this.code, message: this.message };
  }
}

/** Ошибка бизнес-логики — в том числе из другой копии модуля (см. APP_ERROR). */
export function isAppError(error: unknown): error is AppError {
  return typeof error === 'object' && error !== null && APP_ERROR in error;
}

export class ValidationError extends AppError {
  override readonly code = 'VALIDATION';

  constructor(
    message = 'Проверьте правильность заполнения полей',
    readonly fieldErrors: Record<string, string[]> = {},
  ) {
    super(message);
  }

  override toActionError(): ActionError {
    return { ...super.toActionError(), fieldErrors: this.fieldErrors };
  }
}

export class UnauthorizedError extends AppError {
  override readonly code = 'UNAUTHORIZED';

  constructor(message = 'Войдите в аккаунт, чтобы продолжить') {
    super(message);
  }
}

export class ForbiddenError extends AppError {
  override readonly code = 'FORBIDDEN';

  constructor(message = 'Недостаточно прав для этого действия') {
    super(message);
  }
}

export class NotFoundError extends AppError {
  override readonly code = 'NOT_FOUND';

  constructor(message = 'Не найдено') {
    super(message);
  }
}

export class ConflictError extends AppError {
  override readonly code = 'CONFLICT';
}

export class RateLimitedError extends AppError {
  override readonly code = 'RATE_LIMITED';

  constructor(message = 'Слишком много попыток. Попробуйте немного позже') {
    super(message);
  }
}

export type OutOfStockItem = { name: string; available: number };

export class OutOfStockError extends AppError {
  override readonly code = 'OUT_OF_STOCK';

  constructor(readonly items: readonly OutOfStockItem[]) {
    super(
      `Недостаточно товара на складе: ${items
        .map(
          (item) =>
            `${item.name} (${item.available > 0 ? `доступно ${String(item.available)}` : 'нет в наличии'})`,
        )
        .join(', ')}`,
    );
  }
}
