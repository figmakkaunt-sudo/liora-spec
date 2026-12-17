import { z } from 'zod';

import { emailSchema } from '@/shared/schemas/auth';

/** Подписка на новости (TECH.md §4.1): заглушка — адрес проверяется, но нигде не сохраняется. */
export const subscribeSchema = z.object({ email: emailSchema });
export type SubscribeInput = z.input<typeof subscribeSchema>;
