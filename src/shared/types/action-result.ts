export const ERROR_CODES = [
  'VALIDATION',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'RATE_LIMITED',
  'OUT_OF_STOCK',
  'INTERNAL',
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

export type ActionError = {
  code: ErrorCode;
  message: string;
  /** Ошибки по полям формы — раскладываются в react-hook-form через setError */
  fieldErrors?: Record<string, string[]>;
};

/** Результат server action: данные либо описание ошибки без деталей реализации. */
export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: ActionError };
