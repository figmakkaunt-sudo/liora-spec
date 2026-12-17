import { z } from 'zod';

import { entityId } from '@/shared/schemas/entity-id';

/*
 * Формы категории и коллекции (TECH.md §4.11.2): общая основа, у категории — свои поля
 * (изображение, «есть размеры»). Одна схема — для формы в модальном окне и для server action.
 */

const slugSchema = z
  .string()
  .trim()
  .min(1, 'Укажите slug')
  .max(100, 'Слишком длинный slug')
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Только латинские буквы, цифры и дефис');

const catalogEntityBaseSchema = z.object({
  name: z.string().trim().min(1, 'Введите название').max(100, 'Слишком длинное название'),
  slug: slugSchema,
  description: z
    .string()
    .trim()
    .max(1000, 'Описание — не длиннее 1000 символов')
    .transform((value) => value || null),
  isActive: z.boolean(),
});

export const collectionFormSchema = catalogEntityBaseSchema;
export type CollectionFormInput = z.input<typeof collectionFormSchema>;
export type CollectionFormData = z.output<typeof collectionFormSchema>;

export const categoryFormSchema = catalogEntityBaseSchema.extend({
  hasSizes: z.boolean(),
  /** Новое изображение — id загрузки; null — без изменений */
  imageUploadId: z.uuid().nullable(),
  /** Убрать текущее изображение */
  removeImage: z.boolean(),
});
export type CategoryFormInput = z.input<typeof categoryFormSchema>;
export type CategoryFormData = z.output<typeof categoryFormSchema>;

export const saveCategorySchema = z.object({ id: entityId.nullable(), data: categoryFormSchema });
export const saveCollectionSchema = z.object({
  id: entityId.nullable(),
  data: collectionFormSchema,
});
export const moveEntitySchema = z.object({ id: entityId, direction: z.enum(['up', 'down']) });
export type MoveDirection = z.infer<typeof moveEntitySchema>['direction'];
