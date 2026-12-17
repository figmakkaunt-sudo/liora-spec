import { z } from 'zod';

import { USER_ROLES } from '@/shared/constants/user';
import { entityId } from '@/shared/schemas/entity-id';

/** Блокировка и разблокировка пользователя (TECH.md §4.11.4) */
export const setUserBlockedSchema = z.object({ id: entityId, blocked: z.boolean() });

/** Смена роли customer ↔ admin */
export const setUserRoleSchema = z.object({ id: entityId, role: z.enum(USER_ROLES) });
