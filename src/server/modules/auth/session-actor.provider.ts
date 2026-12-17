import 'server-only';

import type { Actor, IActorProvider } from '@/server/core/actor';
import type { SessionService } from '@/server/modules/auth/session.service';

/**
 * Текущий пользователь server action — по cookie сессии (заменил AnonymousActorProvider этапа 2).
 * Проверка роли — в createAction для каждого действия, а не в UI (TECH.md §9.4).
 */
export class SessionActorProvider implements IActorProvider {
  constructor(
    private readonly readToken: () => Promise<string | null>,
    private readonly sessions: Pick<SessionService, 'validate'>,
  ) {}

  async getActor(): Promise<Actor | null> {
    const token = await this.readToken();
    if (!token) return null;
    const user = this.sessions.validate(token);
    return user ? { id: user.id, role: user.role } : null;
  }
}
