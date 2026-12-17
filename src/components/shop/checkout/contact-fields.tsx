'use client';

import type { ReactNode } from 'react';
import { Controller, useWatch } from 'react-hook-form';

import { SelectField } from '@/components/common/select-field';
import { TextField } from '@/components/common/text-field';
import {
  SECTION_TITLE_CLASSES,
  useCheckoutForm,
  useFieldError,
} from '@/components/shop/checkout/checkout-form-context';
import { CITY_NAMES } from '@/shared/constants/cities';
import { maskPhoneInput } from '@/shared/utils/phone';

export const CITY_OPTIONS = CITY_NAMES.map((city) => ({ value: city, label: city }));

type ContactFieldsProps = {
  onCityChange: (city: string) => void;
  /** Строка под заголовком: гостю — предложение войти */
  note?: ReactNode;
};

/** Контактные данные (TECH.md §4.7): имя, телефон с маской, email, город, индекс. */
export function ContactFields({ onCityChange, note }: ContactFieldsProps) {
  const { register, control } = useCheckoutForm();
  const deliveryMethod = useWatch({ control, name: 'delivery.method' });
  const errors = {
    customerName: useFieldError('customerName'),
    phone: useFieldError('phone'),
    email: useFieldError('email'),
    city: useFieldError('city'),
    postalCode: useFieldError('delivery.postalCode'),
  };
  const postRequired = deliveryMethod === 'russian_post';

  return (
    <section aria-labelledby="checkout-contacts-title" className="flex flex-col gap-4">
      <h2 id="checkout-contacts-title" className={SECTION_TITLE_CLASSES}>
        Контактные данные
      </h2>
      {note}
      <TextField
        label="Имя и фамилия"
        autoComplete="name"
        required
        error={errors.customerName}
        {...register('customerName')}
      />
      <Controller
        control={control}
        name="phone"
        render={({ field }) => (
          <TextField
            label="Телефон"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="+7 (___) ___-__-__"
            required
            error={errors.phone}
            name={field.name}
            ref={field.ref}
            value={field.value}
            onBlur={field.onBlur}
            onChange={(event) => {
              field.onChange(maskPhoneInput(event.target.value, field.value));
            }}
          />
        )}
      />
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        error={errors.email}
        hint="Пришлём письмо с номером и составом заказа"
        {...register('email')}
      />
      <Controller
        control={control}
        name="city"
        render={({ field }) => (
          <SelectField
            label="Город"
            placeholder="Выберите город"
            options={CITY_OPTIONS}
            required
            name={field.name}
            value={field.value}
            triggerRef={field.ref}
            onBlur={field.onBlur}
            onValueChange={onCityChange}
            error={errors.city}
          />
        )}
      />
      <TextField
        label="Почтовый индекс"
        autoComplete="postal-code"
        inputMode="numeric"
        maxLength={6}
        required={postRequired}
        error={errors.postalCode}
        hint={postRequired ? 'Обязателен для доставки Почтой России' : 'Необязательно'}
        {...register('delivery.postalCode')}
      />
    </section>
  );
}
