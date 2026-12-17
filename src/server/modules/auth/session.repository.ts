import 'server-only';

import type { Database } from 'better-sqlite3';

import { toSqlDateTime } from '@/server/db/sql-values';
import type { Session, SessionRow } from '@/server/modules/auth/auth.types';
import { SessionMapper } from '@/server/modules/auth/session.mapper';

export interface ISessionRepository {
  create(session: Session): void;
  /** По SHA-256 токена */
  findById(id: string): Session | null;
  updateExpiry(id: string, expiresAt: Date): void;
  delete(id: string): void;
  /** Все сессии пользователя — при смене пароля и блокировке (TECH.md §9.3) */
  deleteByUser(userId: number): void;
  deleteExpired(now: Date): void;
}

function prepareStatements(db: Database) {
  return {
    insert: db.prepare<[SessionRow]>(
      `INSERT INTO sessions (id, user_id, expires_at, user_agent, created_at)
       VALUES (@id, @user_id, @expires_at, @user_agent, @created_at)`,
    ),
    findById: db.prepare<[string], SessionRow>('SELECT * FROM sessions WHERE id = ?'),
    updateExpiry: db.prepare<[string, string]>('UPDATE sessions SET expires_at = ? WHERE id = ?'),
    delete: db.prepare<[string]>('DELETE FROM sessions WHERE id = ?'),
    deleteByUser: db.prepare<[number]>('DELETE FROM sessions WHERE user_id = ?'),
    // формат дат единый (YYYY-MM-DD HH:MM:SS, UTC), поэтому строки сравниваются как время
    deleteExpired: db.prepare<[string]>('DELETE FROM sessions WHERE expires_at <= ?'),
  };
}

/**
 * Сессии. Не наследует BaseRepository: ключ — строка-хэш, а не числовой id,
 * и контракт findById(id: number) здесь был бы ложным.
 */
export class SessionRepository implements ISessionRepository {
  private readonly statements: ReturnType<typeof prepareStatements>;

  constructor(db: Database) {
    this.statements = prepareStatements(db);
  }

  create(session: Session): void {
    this.statements.insert.run({
      id: session.id,
      user_id: session.userId,
      expires_at: toSqlDateTime(session.expiresAt),
      user_agent: session.userAgent,
      created_at: toSqlDateTime(session.createdAt),
    });
  }

  findById(id: string): Session | null {
    const row = this.statements.findById.get(id);
    return row ? SessionMapper.toEntity(row) : null;
  }

  updateExpiry(id: string, expiresAt: Date): void {
    this.statements.updateExpiry.run(toSqlDateTime(expiresAt), id);
  }

  delete(id: string): void {
    this.statements.delete.run(id);
  }

  deleteByUser(userId: number): void {
    this.statements.deleteByUser.run(userId);
  }

  deleteExpired(now: Date): void {
    this.statements.deleteExpired.run(toSqlDateTime(now));
  }
}
