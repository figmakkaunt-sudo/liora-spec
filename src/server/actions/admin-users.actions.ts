'use server';

import { revalidatePath } from 'next/cache';

import { getServices } from '@/server/container';
import { createAction } from '@/server/core/action';
import { ADMIN_USERS_PATH } from '@/shared/constants/navigation';
import { setUserBlockedSchema, setUserRoleSchema } from '@/shared/schemas/admin-users';

/*
 * Действия над пользователями (TECH.md §4.11.4): только администратор; над собой — нельзя
 * (проверка в AdminUserService по id из сессии, а не из запроса).
 */

export const setUserBlockedAction = createAction({
  schema: setUserBlockedSchema,
  auth: 'admin',
  handler: ({ id, blocked }, { actor }) => {
    getServices().adminUsers.setBlocked(id, blocked, actor.id);
    revalidatePath(ADMIN_USERS_PATH, 'layout');
    return { id, blocked };
  },
});

export const setUserRoleAction = createAction({
  schema: setUserRoleSchema,
  auth: 'admin',
  handler: ({ id, role }, { actor }) => {
    getServices().adminUsers.setRole(id, role, actor.id);
    revalidatePath(ADMIN_USERS_PATH, 'layout');
    return { id, role };
  },
});
