import 'server-only';

import { addMs, DAY_MS, type IClock } from '@/server/core/clock';
import { generateSessionToken, sha256 } from '@/server/core/crypto';
import type { ISessionRepository } from '@/server/modules/auth/session.repository';
import { UserMapper } from '@/server/modules/auth/user.mapper';
import type { IUserRepository } from '@/server/modules/auth/user.repository';
import { SESSION_RENEW_BEFORE_DAYS } from '@/shared/constants/auth';
import type { SessionUserDto } from '@/shared/dto/user.dto';

/** Токен из cookie: base64url от 32 байт — 43 символа; прочее даже не ищем в БД. */
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

/**
 * Сессии (TECH.md §4.8.5): случайный токен в cookie, в БД — только его SHA-256;
 * срок 30 дней со скользящим продлением, если до истечения меньше 15 дней.
 */
export class SessionService {
  private readonly ttlMs: number;

  constructor(
    private readonly sessions: ISessionRepository,
    private readonly users: Pick<IUserRepository, 'findById'>,
    private readonly clock: IClock,
    ttlDays: number,
  ) {
    this.ttlMs = ttlDays * DAY_MS;
  }

  /** Новая сессия; токен возвращается один раз — для cookie. */
  create(userId: number, userAgent: string | null): { token: string; expiresAt: Date } {
    const now = this.clock.now();
    const token = generateSessionToken();
    const expiresAt = addMs(now, this.ttlMs);
    // заодно чистим просроченные — отдельный планировщик для макета не нужен
    this.sessions.deleteExpired(now);
    this.sessions.create({ id: sha256(token), userId, expiresAt, userAgent, createdAt: now });
    return { token, expiresAt };
  }

  /**
   * Пользователь по токену; null — токена нет в БД, сессия истекла или аккаунт не активен
   * (такая сессия удаляется). Сессию с остатком меньше 15 дней продлевает на полный срок.
   */
  validate(token: string): SessionUserDto | null {
    if (!TOKEN_PATTERN.test(token)) return null;
    const id = sha256(token);
    const session = this.sessions.findById(id);
    if (!session) return null;

    const now = this.clock.now();
    if (session.expiresAt.getTime() <= now.getTime()) {
      this.sessions.delete(id);
      return null;
    }
    const user = this.users.findById(session.userId);
    if (user?.status !== 'active') {
      this.sessions.delete(id);
      return null;
    }
    if (session.expiresAt.getTime() - now.getTime() < SESSION_RENEW_BEFORE_DAYS * DAY_MS) {
      this.sessions.updateExpiry(id, addMs(now, this.ttlMs));
    }
    return UserMapper.toSessionUser(user);
  }

  /** Выход: сессия удаляется (§4.8.5). */
  revoke(token: string): void {
    if (TOKEN_PATTERN.test(token)) this.sessions.delete(sha256(token));
  }

  get ttlSeconds(): number {
    return Math.round(this.ttlMs / 1000);
  }
}
