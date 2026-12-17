import { z } from 'zod';

import { deliveryStrategy, type DeliveryDetails } from '@/shared/checkout/delivery-strategies';
import { MAX_CART_LINE_QUANTITY, MAX_CART_LINES } from '@/shared/constants/cart';
import { CITY_NAMES } from '@/shared/constants/cities';
import {
  ORDER_COMMENT_MAX_LENGTH,
  ORDER_NUMBER_PATTERN,
  PAYMENT_METHODS,
} from '@/shared/constants/orders';
import { phoneSchema } from '@/shared/schemas/account';
import { emailSchema } from '@/shared/schemas/auth';
import { cartLineRefSchema } from '@/shared/schemas/cart';

/*
 * Оформление заказа (TECH.md §4.7): одна схема формы — для react-hook-form и server action.
 * Цен во входе нет: лишние поля (price, total…) Zod отбрасывает, суммы считает сервер.
 */

const customerNameSchema = z
  .string()
  .trim()
  .min(1, 'Введите имя и фамилию')
  .max(120, 'Слишком длинное имя')
  .regex(/\p{L}/u, 'Введите имя и фамилию');

/** Индекс — одно поле в контактах; обязателен только для «Почты России» (решение заказчика). */
const optionalPostalCode = z
  .string()
  .trim()
  .regex(/^(\d{6})?$/, 'Индекс — 6 цифр')
  .transform((value) => value || null);

const requiredPostalCode = z
  .string()
  .trim()
  .min(1, 'Для Почты России укажите индекс')
  .regex(/^\d{6}$/, 'Индекс — 6 цифр');

// поле способа, который ещё не выбирали, в форме может отсутствовать (undefined)
const addressSchema = z
  .string({ error: 'Укажите адрес' })
  .trim()
  .min(1, 'Укажите адрес')
  .min(5, 'Укажите улицу, дом и квартиру')
  .max(300, 'Слишком длинный адрес');

/**
 * Поля доставки — discriminated union по способу (§4.7): у каждого способа свои обязательные
 * поля. После проверки — общий вид DeliveryDetails для стратегий.
 */
const deliverySchema = z
  .discriminatedUnion(
    'method',
    [
      z.object({
        method: z.literal('cdek_pickup'),
        pickupPointId: z
          .string({ error: 'Выберите пункт выдачи' })
          .trim()
          .min(1, 'Выберите пункт выдачи')
          .max(20),
        postalCode: optionalPostalCode,
      }),
      z.object({
        method: z.literal('courier'),
        address: addressSchema,
        postalCode: optionalPostalCode,
      }),
      z.object({
        method: z.literal('russian_post'),
        address: addressSchema,
        postalCode: requiredPostalCode,
      }),
      z.object({ method: z.literal('store_pickup'), postalCode: optionalPostalCode }),
    ],
    { error: 'Выберите способ доставки' },
  )
  .transform((delivery): DeliveryDetails => ({
    method: delivery.method,
    address: 'address' in delivery ? delivery.address : null,
    pickupPointId: 'pickupPointId' in delivery ? delivery.pickupPointId : null,
    postalCode: delivery.postalCode,
  }));

export const checkoutFormSchema = z
  .object({
    customerName: customerNameSchema,
    phone: phoneSchema,
    email: emailSchema,
    // в форме до выбора — пустая строка; после проверки — город из справочника
    city: z.string().pipe(z.enum(CITY_NAMES, { error: 'Выберите город' })),
    paymentMethod: z.enum(PAYMENT_METHODS, { error: 'Выберите способ оплаты' }),
    delivery: deliverySchema,
    comment: z
      .string()
      .trim()
      .max(
        ORDER_COMMENT_MAX_LENGTH,
        `Комментарий — не длиннее ${String(ORDER_COMMENT_MAX_LENGTH)} символов`,
      )
      .transform((value) => value || null),
  })
  .superRefine((data, ctx) => {
    // связь доставки с другими полями: пункт выдачи СДЭК — из выбранного города
    for (const issue of deliveryStrategy(data.delivery.method).validate(data.delivery, data.city)) {
      ctx.addIssue({ code: 'custom', path: issue.path, message: issue.message });
    }
  });
export type CheckoutFormInput = z.input<typeof checkoutFormSchema>;

/** Позиция заказа: только идентификаторы и количество — цену сервер берёт из БД. */
export const orderItemSchema = cartLineRefSchema.extend({
  quantity: z.number().int().min(1).max(MAX_CART_LINE_QUANTITY),
});

const orderItemsSchema = z
  .array(orderItemSchema)
  .min(1, 'В корзине нет товаров для заказа')
  .max(MAX_CART_LINES)
  .refine(
    (items) => new Set(items.map((item) => item.variantId)).size === items.length,
    'Позиции заказа повторяются',
  );

/** Вход server action: поля формы + позиции корзины. */
export const checkoutSchema = checkoutFormSchema.and(z.object({ items: orderItemsSchema }));
export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutData = z.output<typeof checkoutSchema>;

/** Демо-оплата и страницы заказа: номер из URL. */
export const orderNumberSchema = z
  .string()
  .trim()
  .regex(ORDER_NUMBER_PATTERN, 'Некорректный номер заказа');
