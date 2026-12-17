import 'server-only';

import type { UserRole } from '@/shared/constants/user';

/** Тот, кто выполняет действие: текущий авторизованный пользователь. */
export type Actor = {
  id: number;
  role: UserRole;
};

export interface IActorProvider {
  getActor(): Promise<Actor | null>;
}

/**
 * Пока сессий нет (появятся на этапе 5), никто не авторизован: действия с auth 'user' / 'admin'
 * отклоняются — запрет по умолчанию.
 */
export class AnonymousActorProvider implements IActorProvider {
  getActor(): Promise<Actor | null> {
    return Promise.resolve(null);
  }
}
