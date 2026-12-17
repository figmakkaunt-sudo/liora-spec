'use server';

import { revalidatePath } from 'next/cache';

import { startSession } from '@/server/actions/session-start';
import { getServices } from '@/server/container';
import { createAction } from '@/server/core/action';
import { changePasswordSchema, profileSchema, setFavoriteSchema } from '@/shared/schemas/account';

/** Профиль ЛК (TECH.md §4.9): имя, фамилия, телефон. */
export const updateProfileAction = createAction({
  schema: profileSchema,
  auth: 'user',
  handler: ({ firstName, lastName, phone }, { actor }) => {
    const user = getServices().auth.updateProfile(actor.id, { firstName, lastName, phone });
    // имя пользователя — в меню шапки на всех страницах витрины
    revalidatePath('/', 'layout');
    return user;
  },
});

/** Смена пароля: все сессии удаляются (TECH.md §9.3), текущее устройство входит заново. */
export const changePasswordAction = createAction({
  schema: changePasswordSchema,
  auth: 'user',
  handler: async ({ currentPassword, password }, { actor }) => {
    await getServices().auth.changePassword(actor.id, { currentPassword, password });
    await startSession(actor.id);
    return { changed: true };
  },
});

/** «Сердце» авторизованного: избранное хранится на сервере (TECH.md §4.6). */
export const setFavoriteAction = createAction({
  schema: setFavoriteSchema,
  auth: 'user',
  handler: ({ productId, active }, { actor }) => {
    getServices().favorites.setFavorite(actor.id, productId, active);
    return { productId, active };
  },
});
