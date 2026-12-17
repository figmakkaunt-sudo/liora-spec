import { z } from 'zod';

/** id записи БД во входе server action: положительное целое (TECH.md §9.6) */
export const entityId = z.number().int().positive();

export const entityIdSchema = z.object({ id: entityId });
