import 'server-only';

import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

/** SHA-256 в hex — в БД хранятся только хэши кодов и токенов (TECH.md §9.2, §9.3). */
export function sha256(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

/** Сравнение хэшей за постоянное время: не выдаёт по времени ответа, сколько символов совпало. */
export function hashesEqual(a: string, b: string): boolean {
  const left = Buffer.from(a, 'hex');
  const right = Buffer.from(b, 'hex');
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Токен сессии: 32 случайных байта в base64url (TECH.md §4.8.5). */
export function generateSessionToken(): string {
  return randomBytes(32).toString('base64url');
}

/** Токен доступа гостя к своему заказу (cookie last_order) — такой же стойкости, как у сессии. */
export function generateAccessToken(): string {
  return generateSessionToken();
}

export interface ICodeGenerator {
  /** Код подтверждения из цифр заданной длины */
  generate(length: number): string;
}

/** Криптостойкий генератор кодов: crypto.randomInt, ведущие нули сохраняются. */
export class CryptoCodeGenerator implements ICodeGenerator {
  generate(length: number): string {
    return String(randomInt(0, 10 ** length)).padStart(length, '0');
  }
}
