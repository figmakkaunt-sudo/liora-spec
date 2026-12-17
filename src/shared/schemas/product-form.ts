import { z } from 'zod';

import {
  MAX_PRODUCT_IMAGES,
  MAX_PRODUCT_VARIANTS,
  PURITIES_BY_METAL,
} from '@/shared/constants/admin';
import { METAL_CODES, METAL_COLORS, PURITIES } from '@/shared/constants/catalog';
import { METAL_LABELS } from '@/shared/constants/labels';
import { parseRublesInput } from '@/shared/pricing/money';

/*
 * Форма товара в админке (TECH.md §4.11.1) — одна схема для react-hook-form и server action.
 * Числа в форме — строки (так их отдают поля ввода), в данные — числа; деньги — копейки.
 */

/** Пустое поле → null */
const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => value || null);

/** Выбор id из списка: '' — ничего не выбрано */
const requiredId = (message: string) =>
  z
    .string()
    .regex(/^\d+$/, message)
    .transform((value) => Number(value));

const optionalId = z
  .string()
  .regex(/^(\d+)?$/, 'Выберите значение из списка')
  .transform((value) => (value ? Number(value) : null));

const MONEY_FORMAT = 'Сумма в рублях, например 23 679,50';

/** Цена: «23 679,50» → копейки, больше нуля */
const requiredMoney = z
  .string()
  .trim()
  .min(1, 'Укажите цену')
  .transform((value, ctx): number => {
    const kopecks = parseRublesInput(value);
    if (kopecks === null || kopecks === 0) {
      ctx.addIssue({
        code: 'custom',
        message: kopecks === 0 ? 'Цена должна быть больше 0' : MONEY_FORMAT,
      });
      return z.NEVER;
    }
    return kopecks;
  });

/** Старая цена: пусто → null */
const optionalMoney = z
  .string()
  .trim()
  .transform((value, ctx): number | null => {
    if (!value) return null;
    const kopecks = parseRublesInput(value);
    if (kopecks === null) {
      ctx.addIssue({ code: 'custom', message: MONEY_FORMAT });
      return z.NEVER;
    }
    return kopecks;
  });

/** Положительное число с двумя знаками после запятой: вес, ширина */
const optionalMeasure = (max: number, unit: string) =>
  z
    .string()
    .trim()
    .transform((value, ctx): number | null => {
      if (!value) return null;
      const number = Number(value.replace(',', '.'));
      if (!/^\d+([.,]\d{1,2})?$/.test(value) || number <= 0 || number > max) {
        ctx.addIssue({
          code: 'custom',
          message: `Число больше 0 и не больше ${String(max)} ${unit}`,
        });
        return z.NEVER;
      }
      return number;
    });

const purityValues: readonly string[] = PURITIES.map(String);

export const productVariantInputSchema = z.object({
  /** '' — товар без размера */
  size: z
    .string()
    .trim()
    .transform((value, ctx): number | null => {
      if (!value) return null;
      const size = Number(value.replace(',', '.'));
      if (!/^\d{1,2}([.,]\d)?$/.test(value) || size <= 0) {
        ctx.addIssue({ code: 'custom', message: 'Размер — число, например 16.5' });
        return z.NEVER;
      }
      return size;
    }),
  stock: z
    .string()
    .trim()
    .regex(/^\d{1,4}$/, 'Остаток — целое число от 0 до 9999')
    .transform((value) => Number(value)),
});

/** Фото товара: уже сохранённое (id) или только что загруженное (uploadId) */
export const productImageInputSchema = z
  .object({
    id: z.number().int().positive().optional(),
    uploadId: z.uuid().optional(),
    alt: z.string().trim().max(200, 'Подпись — не длиннее 200 символов'),
  })
  .refine((image) => (image.id === undefined) !== (image.uploadId === undefined), {
    message: 'У фото нет источника',
  });

export const productFormSchema = z
  .object({
    name: z.string().trim().min(1, 'Введите название').max(200, 'Слишком длинное название'),
    slug: z
      .string()
      .trim()
      .min(1, 'Укажите slug')
      .max(200, 'Слишком длинный slug')
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Только латинские буквы, цифры и дефис'),
    sku: z
      .string()
      .trim()
      .min(1, 'Введите артикул')
      .max(40, 'Слишком длинный артикул')
      .regex(/^[A-Za-z0-9]+(-[A-Za-z0-9]+)*$/, 'Артикул — латиница, цифры и дефис'),
    categoryId: requiredId('Выберите категорию'),
    collectionId: optionalId,
    description: optionalText(5000, 'Описание — не длиннее 5000 символов'),
    careText: optionalText(2000, 'Текст ухода — не длиннее 2000 символов'),
    metal: z
      .enum(['', ...METAL_CODES], { error: 'Выберите металл из списка' })
      .transform((value) => value || null),
    metalColor: z
      .enum(['', ...METAL_COLORS], { error: 'Выберите цвет из списка' })
      .transform((value) => value || null),
    purity: z
      .string()
      .refine((value) => value === '' || purityValues.includes(value), 'Выберите пробу из списка')
      .transform((value) => PURITIES.find((purity) => String(purity) === value) ?? null),
    insertName: optionalText(100, 'Слишком длинное название вставки'),
    weightG: optionalMeasure(1000, 'г'),
    widthMm: optionalMeasure(100, 'мм'),
    price: requiredMoney,
    oldPrice: optionalMoney,
    isNew: z.boolean(),
    isActive: z.boolean(),
    variants: z
      .array(productVariantInputSchema)
      .min(1, 'Добавьте хотя бы один вариант')
      .max(MAX_PRODUCT_VARIANTS, `Не больше ${String(MAX_PRODUCT_VARIANTS)} размеров`),
    images: z
      .array(productImageInputSchema)
      .max(MAX_PRODUCT_IMAGES, `Не больше ${String(MAX_PRODUCT_IMAGES)} фото`),
  })
  .superRefine((data, ctx) => {
    const issue = (path: (string | number)[], message: string) => {
      ctx.addIssue({ code: 'custom', path, message });
    };
    if (data.oldPrice !== null && data.oldPrice <= data.price) {
      issue(['oldPrice'], 'Старая цена должна быть больше цены');
    }
    if (data.metal === null && (data.metalColor !== null || data.purity !== null)) {
      issue(['metal'], 'Укажите металл');
    }
    if (data.metalColor !== null && data.metal !== null && data.metal !== 'gold') {
      issue(['metalColor'], 'Цвет указывается только для золота');
    }
    if (data.metal !== null && data.purity !== null) {
      const allowed: readonly number[] = PURITIES_BY_METAL[data.metal];
      if (!allowed.includes(data.purity)) {
        issue(['purity'], `${METAL_LABELS[data.metal]}: проба ${allowed.join(' или ')}`);
      }
    }
    const seen = new Set<number | null>();
    data.variants.forEach((variant, index) => {
      if (seen.has(variant.size)) issue(['variants', index, 'size'], 'Размер повторяется');
      seen.add(variant.size);
    });
  });

export type ProductFormInput = z.input<typeof productFormSchema>;
export type ProductFormData = z.output<typeof productFormSchema>;

/** Вход действия сохранения: id — при редактировании */
export const saveProductSchema = z.object({
  id: z.number().int().positive().nullable(),
  data: productFormSchema,
});
export type SaveProductInput = z.input<typeof saveProductSchema>;
