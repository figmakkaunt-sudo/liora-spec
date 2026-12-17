import 'server-only';

import type { Database } from 'better-sqlite3';

import { BaseRepository } from '@/server/core/base.repository';
import { toSqlDateTime } from '@/server/db/sql-values';
import type {
  NewVerificationCode,
  VerificationCode,
  VerificationCodeRow,
} from '@/server/modules/auth/auth.types';
import { VerificationCodeMapper } from '@/server/modules/auth/session.mapper';
import type { VerificationPurpose } from '@/shared/constants/auth';

export interface IVerificationCodeRepository {
  create(data: NewVerificationCode): VerificationCode;
  /** Последний выданный код (в том числе использованный) — для паузы перед повторной отправкой */
  findLatest(userId: number, purpose: VerificationPurpose): VerificationCode | null;
  /** Последний неиспользованный код */
  findActive(userId: number, purpose: VerificationPurpose): VerificationCode | null;
  /** +1 попытка; возвращает новое число попыток */
  incrementAttempts(id: number): number;
  consume(id: number, at: Date): void;
  /** Аннулирует все неиспользованные коды — при выдаче нового (TECH.md §4.8.2) */
  consumeAll(userId: number, purpose: VerificationPurpose, at: Date): void;
  /** Код, письмо с которым не ушло: не должен блокировать повторную отправку */
  delete(id: number): void;
}

type CodeInsertRow = Omit<VerificationCodeRow, 'id' | 'attempts' | 'consumed_at'>;

function prepareStatements(db: Database) {
  return {
    insert: db.prepare<[CodeInsertRow], VerificationCodeRow>(
      `INSERT INTO verification_codes (user_id, purpose, code_hash, expires_at, created_at)
       VALUES (@user_id, @purpose, @code_hash, @expires_at, @created_at)
       RETURNING *`,
    ),
    findLatest: db.prepare<[number, string], VerificationCodeRow>(
      `SELECT * FROM verification_codes WHERE user_id = ? AND purpose = ?
       ORDER BY created_at DESC, id DESC LIMIT 1`,
    ),
    findActive: db.prepare<[number, string], VerificationCodeRow>(
      `SELECT * FROM verification_codes WHERE user_id = ? AND purpose = ? AND consumed_at IS NULL
       ORDER BY created_at DESC, id DESC LIMIT 1`,
    ),
    incrementAttempts: db.prepare<[number], { attempts: number }>(
      'UPDATE verification_codes SET attempts = attempts + 1 WHERE id = ? RETURNING attempts',
    ),
    consume: db.prepare<[string, number]>(
      'UPDATE verification_codes SET consumed_at = ? WHERE id = ? AND consumed_at IS NULL',
    ),
    consumeAll: db.prepare<[string, number, string]>(
      `UPDATE verification_codes SET consumed_at = ?
       WHERE user_id = ? AND purpose = ? AND consumed_at IS NULL`,
    ),
    delete: db.prepare<[number]>('DELETE FROM verification_codes WHERE id = ?'),
  };
}

export class VerificationCodeRepository
  extends BaseRepository<VerificationCodeRow, VerificationCode>
  implements IVerificationCodeRepository
{
  private readonly statements: ReturnType<typeof prepareStatements>;

  constructor(db: Database) {
    super(db, 'verification_codes');
    this.statements = prepareStatements(db);
  }

  protected override toEntity(row: VerificationCodeRow): VerificationCode {
    return VerificationCodeMapper.toEntity(row);
  }

  create(data: NewVerificationCode): VerificationCode {
    return this.insertedEntity(
      this.statements.insert.get({
        user_id: data.userId,
        purpose: data.purpose,
        code_hash: data.codeHash,
        expires_at: toSqlDateTime(data.expiresAt),
        created_at: toSqlDateTime(data.createdAt),
      }),
    );
  }

  findLatest(userId: number, purpose: VerificationPurpose): VerificationCode | null {
    const row = this.statements.findLatest.get(userId, purpose);
    return row ? this.toEntity(row) : null;
  }

  findActive(userId: number, purpose: VerificationPurpose): VerificationCode | null {
    const row = this.statements.findActive.get(userId, purpose);
    return row ? this.toEntity(row) : null;
  }

  incrementAttempts(id: number): number {
    return this.statements.incrementAttempts.get(id)?.attempts ?? 0;
  }

  consume(id: number, at: Date): void {
    this.statements.consume.run(toSqlDateTime(at), id);
  }

  consumeAll(userId: number, purpose: VerificationPurpose, at: Date): void {
    this.statements.consumeAll.run(toSqlDateTime(at), userId, purpose);
  }

  delete(id: number): void {
    this.statements.delete.run(id);
  }
}
