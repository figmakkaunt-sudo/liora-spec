import { z } from 'zod';

import { PASSWORD_MAX_LENGTH } from '@/shared/constants/auth';
import { firstNameSchema, newPasswordSchema } from '@/shared/schemas/auth';
import { normalizePhone } from '@/shared/utils/phone';

/** Необязательная строка: пустое поле → null. */
const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => (value === '' ? null : value));

const phoneInput = z.string().trim().max(30, 'Проверьте номер телефона');

/** 10 цифр после +7 → «+7 (999) 123-45-67»; иначе — ошибка поля. */
function toPhone(value: string, ctx: z.RefinementCtx): string {
  const phone = normalizePhone(value);
  if (!phone) {
    ctx.addIssue({ code: 'custom', message: 'Введите номер в формате +7 (999) 123-45-67' });
    return z.NEVER;
  }
  return phone;
}

/** Телефон РФ: пусто или 10 цифр после +7; сохраняется в виде «+7 (999) 123-45-67». */
export const optionalPhoneSchema = phoneInput.transform((value, ctx) =>
  value === '' ? null : toPhone(value, ctx),
);

/** Обязательный телефон РФ (оформление заказа) в том же виде. */
export const phoneSchema = phoneInput
  .min(1, 'Введите телефон')
  .transform((value, ctx) => toPhone(value, ctx));

/** Профиль ЛК (TECH.md §4.9): email не редактируется. */
export const profileSchema = z.object({
  firstName: firstNameSchema,
  lastName: optionalText(60, 'Слишком длинная фамилия'),
  phone: optionalPhoneSchema,
});
export type ProfileInput = z.input<typeof profileSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, 'Введите текущий пароль')
      .max(PASSWORD_MAX_LENGTH, 'Слишком длинный пароль'),
    password: newPasswordSchema,
    passwordConfirm: z.string().min(1, 'Повторите пароль'),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: 'Пароли не совпадают',
    path: ['passwordConfirm'],
  })
  .refine((data) => data.password !== data.currentPassword, {
    message: 'Новый пароль совпадает с текущим',
    path: ['password'],
  });
export type ChangePasswordInput = z.input<typeof changePasswordSchema>;

export const setFavoriteSchema = z.object({
  productId: z.number().int().positive(),
  active: z.boolean(),
});
