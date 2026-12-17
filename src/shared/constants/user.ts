/** Роли и статусы пользователей (TECH.md §1.2, §6.3) — те же значения в CHECK users. */

export const USER_ROLES = ['customer', 'admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** pending — email не подтверждён; blocked — вход запрещён администратором */
export const USER_STATUSES = ['pending', 'active', 'blocked'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];
