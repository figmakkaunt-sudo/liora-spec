import type { UserRole } from '@/shared/constants/user';

/**
 * Текущий пользователь для UI: шапка, ЛК, автозаполнение. Никогда не содержит
 * хэшей пароля, кодов и токенов (TECH.md §5.3.2).
 */
export type SessionUserDto = {
  id: number;
  email: string;
  firstName: string;
  lastName: string | null;
  /** «+7 (999) 123-45-67» */
  phone: string | null;
  role: UserRole;
};
