import 'server-only';

import { fromSqlDateTime, toEnumValue } from '@/server/db/sql-values';
import type {
  Session,
  SessionRow,
  VerificationCode,
  VerificationCodeRow,
} from '@/server/modules/auth/auth.types';
import { VERIFICATION_PURPOSES } from '@/shared/constants/auth';

export const SessionMapper = {
  toEntity(row: SessionRow): Session {
    return {
      id: row.id,
      userId: row.user_id,
      expiresAt: fromSqlDateTime(row.expires_at),
      userAgent: row.user_agent,
      createdAt: fromSqlDateTime(row.created_at),
    };
  },
} as const;

export const VerificationCodeMapper = {
  toEntity(row: VerificationCodeRow): VerificationCode {
    return {
      id: row.id,
      userId: row.user_id,
      purpose: toEnumValue(row.purpose, VERIFICATION_PURPOSES, 'verification_codes.purpose'),
      codeHash: row.code_hash,
      attempts: row.attempts,
      expiresAt: fromSqlDateTime(row.expires_at),
      consumedAt: row.consumed_at ? fromSqlDateTime(row.consumed_at) : null,
      createdAt: fromSqlDateTime(row.created_at),
    };
  },
} as const;
