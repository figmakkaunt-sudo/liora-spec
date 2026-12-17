import 'server-only';

import { unstable_rethrow } from 'next/navigation';
import type { z } from 'zod';

import { getContainer } from '@/server/container';
import type { Actor, IActorProvider } from '@/server/core/actor';
import {
  ForbiddenError,
  isAppError,
  UnauthorizedError,
  ValidationError,
} from '@/server/core/errors';
import type { ILogger } from '@/server/core/logger';
import type { ActionResult } from '@/shared/types/action-result';

export type ActionAuth = 'public' | 'user' | 'admin';

/** Для 'user' и 'admin' обработчик гарантированно получает пользователя. */
type ActorFor<TAuth extends ActionAuth> = TAuth extends 'public' ? Actor | null : Actor;

export type ActionConfig<TSchema extends z.ZodType, TAuth extends ActionAuth, TResult> = {
  schema: TSchema;
  auth: TAuth;
  handler: (
    input: z.output<TSchema>,
    context: { actor: ActorFor<TAuth> },
  ) => TResult | Promise<TResult>;
};

/** Вход типизирован схемой для вызывающего кода, но на сервере всё равно проверяется Zod. */
export type ServerAction<TSchema extends z.ZodType, TResult> = (
  input: z.input<TSchema>,
) => Promise<ActionResult<TResult>>;

export type ActionDeps = {
  actors: IActorProvider;
  logger: ILogger;
};

const INTERNAL_MESSAGE = 'Что-то пошло не так. Попробуйте ещё раз';

/**
 * Единый конвейер действия: доступ → валидация Zod → обработчик → ActionResult.
 * AppError превращается в понятную ошибку, остальные — логируются и скрываются за INTERNAL.
 */
export function buildAction<TSchema extends z.ZodType, TAuth extends ActionAuth, TResult>(
  config: ActionConfig<TSchema, TAuth, TResult>,
  resolveDeps: () => ActionDeps,
): ServerAction<TSchema, TResult> {
  return async (input: unknown) => {
    const { actors, logger } = resolveDeps();
    try {
      const actor = await authorize(config.auth, actors);
      const parsed = config.schema.safeParse(input);
      if (!parsed.success) throw new ValidationError(undefined, fieldErrorsOf(parsed.error));
      const data = await config.handler(parsed.data, { actor });
      return { ok: true, data };
    } catch (error) {
      // redirect()/notFound() из Next — не ошибки, их нужно пробросить дальше
      unstable_rethrow(error);
      if (isAppError(error)) return { ok: false, error: error.toActionError() };
      logger.error('Необработанная ошибка в server action', error);
      return { ok: false, error: { code: 'INTERNAL', message: INTERNAL_MESSAGE } };
    }
  };
}

/** Фабрика server actions приложения (TECH.md §5.3.5); зависимости — из контейнера. */
export function createAction<TSchema extends z.ZodType, TAuth extends ActionAuth, TResult>(
  config: ActionConfig<TSchema, TAuth, TResult>,
): ServerAction<TSchema, TResult> {
  return buildAction(config, getContainer);
}

async function authorize<TAuth extends ActionAuth>(
  auth: TAuth,
  actors: IActorProvider,
): Promise<ActorFor<TAuth>> {
  const actor = await actors.getActor();
  if (auth !== 'public') {
    if (!actor) throw new UnauthorizedError();
    if (auth === 'admin' && actor.role !== 'admin') throw new ForbiddenError();
  }
  // Сужение по условному типу TypeScript не выводит: проверки выше гарантируют соответствие
  return actor as ActorFor<TAuth>;
}

function fieldErrorsOf(error: z.ZodError): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const field = issue.path.length > 0 ? issue.path.map(String).join('.') : '_form';
    (result[field] ??= []).push(issue.message);
  }
  return result;
}
