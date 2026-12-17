import { z } from 'zod';

import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  VERIFICATION_CODE_LENGTH,
} from '@/shared/constants/auth';
import { PRODUCT_IDS_LIMIT } from '@/shared/constants/catalog';
import { productIdSchema } from '@/shared/schemas/product-ids';

/*
 * Схемы форм аутентификации (TECH.md §4.8): одна схема — и для react-hook-form,
 * и для server action. Сообщения — для пользователя.
 */

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Введите email')
  .max(254, 'Слишком длинный email')
  .pipe(z.email('Введите корректный email'))
  .transform((email) => email.toLowerCase());

/** Новый пароль: от 8 символов, хотя бы одна буква и одна цифра. */
export const newPasswordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Пароль — не короче ${String(PASSWORD_MIN_LENGTH)} символов`)
  .max(PASSWORD_MAX_LENGTH, 'Слишком длинный пароль')
  .regex(/\p{L}/u, 'Пароль должен содержать хотя бы одну букву')
  .regex(/\d/, 'Пароль должен содержать хотя бы одну цифру');

/** Пароль при входе — без правил сложности: их могли поменять после регистрации. */
const currentPasswordSchema = z
  .string()
  .min(1, 'Введите пароль')
  .max(PASSWORD_MAX_LENGTH, 'Слишком длинный пароль');

export const firstNameSchema = z
  .string()
  .trim()
  .min(1, 'Введите имя')
  .max(60, 'Слишком длинное имя');

export const verificationCodeSchema = z
  .string()
  .trim()
  .regex(
    new RegExp(`^\\d{${String(VERIFICATION_CODE_LENGTH)}}$`),
    `Введите ${String(VERIFICATION_CODE_LENGTH)} цифр кода`,
  );

const PASSWORDS_MISMATCH = 'Пароли не совпадают';

export const registerSchema = z
  .object({
    firstName: firstNameSchema,
    email: emailSchema,
    password: newPasswordSchema,
    passwordConfirm: z.string().min(1, 'Повторите пароль'),
    consent: z.boolean().refine((value) => value, {
      message: 'Нужно согласие с политикой конфиденциальности',
    }),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: PASSWORDS_MISMATCH,
    path: ['passwordConfirm'],
  });
export type RegisterInput = z.input<typeof registerSchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: currentPasswordSchema,
});
export type LoginInput = z.input<typeof loginSchema>;

export const verifyEmailSchema = z.object({
  email: emailSchema,
  code: verificationCodeSchema,
});
export type VerifyEmailInput = z.input<typeof verifyEmailSchema>;

export const forgotPasswordSchema = z.object({ email: emailSchema });
export type ForgotPasswordInput = z.input<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    email: emailSchema,
    code: verificationCodeSchema,
    password: newPasswordSchema,
    passwordConfirm: z.string().min(1, 'Повторите пароль'),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: PASSWORDS_MISMATCH,
    path: ['passwordConfirm'],
  });
export type ResetPasswordInput = z.input<typeof resetPasswordSchema>;

/**
 * Что форма входа (и подтверждения, и сброса пароля) добавляет к своим полям:
 * избранное гостя для объединения с серверным и адрес возврата.
 */
export const sessionStartExtras = z.object({
  guestFavoriteIds: z.array(productIdSchema).max(PRODUCT_IDS_LIMIT).default([]),
  returnTo: z.string().max(300).optional(),
});
export type SessionStartExtras = z.input<typeof sessionStartExtras>;

export const resendCodeSchema = z.object({ email: emailSchema });
