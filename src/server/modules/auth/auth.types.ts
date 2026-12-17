import 'server-only';

import type { VerificationPurpose } from '@/shared/constants/auth';
import type { UserRole, UserStatus } from '@/shared/constants/user';

/* Row — строка SQLite как есть; Entity — для сервисов (camelCase, Date). */

export type UserRow = {
  id: number;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string | null;
  phone: string | null;
  role: string;
  status: string;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
};

export type User = {
  id: number;
  email: string;
  /** argon2id; никогда не покидает сервер (TECH.md §9.1) */
  passwordHash: string;
  firstName: string;
  lastName: string | null;
  phone: string | null;
  role: UserRole;
  status: UserStatus;
  emailVerifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type NewUser = Pick<User, 'email' | 'passwordHash' | 'firstName' | 'role' | 'status'> & {
  lastName?: string | null;
  phone?: string | null;
  emailVerifiedAt?: Date | null;
};

export type UserProfileUpdate = Pick<User, 'firstName' | 'lastName' | 'phone'>;

/** Строка списка пользователей админки */
export type AdminUserEntry = User & { ordersCount: number };

export type SessionRow = {
  id: string;
  user_id: number;
  expires_at: string;
  user_agent: string | null;
  created_at: string;
};

export type Session = {
  /** SHA-256 токена; сам токен хранится только в cookie */
  id: string;
  userId: number;
  expiresAt: Date;
  userAgent: string | null;
  createdAt: Date;
};

export type VerificationCodeRow = {
  id: number;
  user_id: number;
  purpose: string;
  code_hash: string;
  attempts: number;
  expires_at: string;
  consumed_at: string | null;
  created_at: string;
};

export type VerificationCode = {
  id: number;
  userId: number;
  purpose: VerificationPurpose;
  /** SHA-256 кода (TECH.md §9.2) */
  codeHash: string;
  attempts: number;
  expiresAt: Date;
  /** Код использован или аннулирован */
  consumedAt: Date | null;
  createdAt: Date;
};

export type NewVerificationCode = Pick<
  VerificationCode,
  'userId' | 'purpose' | 'codeHash' | 'expiresAt' | 'createdAt'
>;
