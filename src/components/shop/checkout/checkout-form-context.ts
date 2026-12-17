'use client';

import { useFormContext, type FieldPath } from 'react-hook-form';

import type { CheckoutFormInput } from '@/shared/schemas/checkout';

export type CheckoutFieldName = FieldPath<CheckoutFormInput>;

/** Поля, ошибки которых сервер раскладывает по форме (остальное — общая ошибка). */
export const CHECKOUT_FIELDS: readonly CheckoutFieldName[] = [
  'customerName',
  'phone',
  'email',
  'city',
  'paymentMethod',
  'delivery.method',
  'delivery.pickupPointId',
  'delivery.address',
  'delivery.postalCode',
  'comment',
];

export function useCheckoutForm() {
  return useFormContext<CheckoutFormInput>();
}

/**
 * Сообщение об ошибке поля. Через getFieldState: у полей доставки (discriminated union)
 * errors.delivery?.address не типизируется — адреса нет у части способов.
 */
export function useFieldError(name: CheckoutFieldName): string | undefined {
  const { getFieldState, formState } = useCheckoutForm();
  return getFieldState(name, formState).error?.message;
}

/** Заголовок раздела формы (как «Контактные данные» на макете). */
export const SECTION_TITLE_CLASSES = 'font-display text-title font-medium';
