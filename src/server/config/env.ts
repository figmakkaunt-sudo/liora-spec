import 'server-only';
import { z } from 'zod';

import { DEFAULT_SESSION_TTL_DAYS } from '@/shared/utils/session-cookie';

const booleanString = z.enum(['true', 'false']).transform((value) => value === 'true');

const SMTP_REQUIRED_KEYS = ['SMTP_USER', 'SMTP_PASSWORD', 'MAIL_FROM'] as const;

export const envSchema = z
  .object({
    APP_URL: z.url().default('http://localhost:3000'),
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    DATABASE_PATH: z.string().min(1).default('./data/liora.db'),
    MAIL_TRANSPORT: z.enum(['console', 'smtp']).default('console'),
    SMTP_HOST: z.string().min(1).default('smtp.mail.ru'),
    SMTP_PORT: z.coerce.number().int().positive().default(465),
    SMTP_SECURE: booleanString.default(true),
    SMTP_USER: z.string().optional(),
    SMTP_PASSWORD: z.string().optional(),
    MAIL_FROM: z.string().optional(),
    ADMIN_EMAIL: z.email().optional(),
    ADMIN_PASSWORD: z.string().min(8).optional(),
    SESSION_TTL_DAYS: z.coerce.number().int().positive().default(DEFAULT_SESSION_TTL_DAYS),
  })
  .superRefine((env, ctx) => {
    if (env.MAIL_TRANSPORT !== 'smtp') return;

    for (const key of SMTP_REQUIRED_KEYS) {
      if (!env[key]) {
        ctx.addIssue({
          code: 'custom',
          path: [key],
          message: 'Обязательно при MAIL_TRANSPORT=smtp',
        });
      }
    }
    // mail.ru отклоняет письма, если отправитель не совпадает с логином SMTP
    if (env.SMTP_USER && env.MAIL_FROM && !env.MAIL_FROM.includes(env.SMTP_USER)) {
      ctx.addIssue({
        code: 'custom',
        path: ['MAIL_FROM'],
        message: 'Адрес отправителя должен совпадать с SMTP_USER',
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

/**
 * Валидирует переменные окружения. Пустые строки считаются отсутствующими,
 * чтобы незаполненные строки из `.env.example` получали значения по умолчанию.
 */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const filled = Object.fromEntries(
    Object.entries(source).filter(([, value]) => value !== undefined && value !== ''),
  );
  const result = envSchema.safeParse(filled);
  if (!result.success) {
    throw new Error(`Некорректные переменные окружения:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

let cachedEnv: Env | undefined;

/** Переменные окружения процесса, проверенные один раз при первом обращении. */
export function getEnv(): Env {
  cachedEnv ??= parseEnv(process.env);
  return cachedEnv;
}
