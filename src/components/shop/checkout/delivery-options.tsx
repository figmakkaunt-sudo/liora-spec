'use client';

import { Controller, useWatch } from 'react-hook-form';

import { SelectField } from '@/components/common/select-field';
import { TextField } from '@/components/common/text-field';
import {
  SECTION_TITLE_CLASSES,
  useCheckoutForm,
  useFieldError,
} from '@/components/shop/checkout/checkout-form-context';
import { ChoiceRadio } from '@/components/shop/checkout/choice-radio';
import { CITY_OPTIONS } from '@/components/shop/checkout/contact-fields';
import { RadioGroup } from '@/components/ui/radio-group';
import { formatPrice } from '@/lib/format-price';
import { deliveryStrategy } from '@/shared/checkout/delivery-strategies';
import { pickupPointsOf } from '@/shared/constants/cities';
import { DELIVERY_METHODS, type DeliveryMethod } from '@/shared/constants/orders';
import { STORE } from '@/shared/constants/store';

type DeliveryOptionsProps = {
  /** Сумма товаров со скидкой — от неё зависит, платная ли доставка */
  goodsTotal: number;
  onCityChange: (city: string) => void;
};

/** «Как доставить?» (TECH.md §4.7): поля меняются в зависимости от способа. */
export function DeliveryOptions({ goodsTotal, onCityChange }: DeliveryOptionsProps) {
  const { control, clearErrors } = useCheckoutForm();
  const methodError = useFieldError('delivery.method');

  return (
    <section aria-labelledby="checkout-delivery-title" className="flex flex-col gap-4">
      <h2 id="checkout-delivery-title" className={SECTION_TITLE_CLASSES}>
        Как доставить?
      </h2>
      <Controller
        control={control}
        name="delivery.method"
        render={({ field }) => (
          <RadioGroup
            ref={field.ref}
            name={field.name}
            value={field.value}
            onValueChange={(method) => {
              field.onChange(method);
              // ошибки полей прежнего способа больше не относятся к делу
              clearErrors(['delivery.pickupPointId', 'delivery.address', 'delivery.postalCode']);
            }}
            aria-labelledby="checkout-delivery-title"
            className="gap-0.5"
          >
            {DELIVERY_METHODS.map((method) => {
              const strategy = deliveryStrategy(method);
              const cost = strategy.calculateCost(goodsTotal);
              return (
                <ChoiceRadio
                  key={method}
                  id={`delivery-${method}`}
                  value={method}
                  selected={field.value === method}
                  label={strategy.label}
                  aside={cost === 0 ? 'бесплатно' : formatPrice(cost)}
                >
                  <DeliveryDetailsFields method={method} onCityChange={onCityChange} />
                </ChoiceRadio>
              );
            })}
          </RadioGroup>
        )}
      />
      {methodError && <p className="text-caption text-danger">{methodError}</p>}
    </section>
  );
}

/** Поля выбранного способа доставки. */
function DeliveryDetailsFields({
  method,
  onCityChange,
}: {
  method: DeliveryMethod;
  onCityChange: (city: string) => void;
}) {
  const { register } = useCheckoutForm();
  const addressError = useFieldError('delivery.address');

  switch (method) {
    case 'cdek_pickup':
      return <CdekPickupFields onCityChange={onCityChange} />;
    case 'courier':
    case 'russian_post':
      return (
        <TextField
          label="Адрес"
          autoComplete="street-address"
          placeholder="Улица, дом, квартира"
          required
          error={addressError}
          hint={method === 'russian_post' ? 'Индекс — в контактных данных выше' : undefined}
          className="max-w-md"
          {...register('delivery.address')}
        />
      );
    case 'store_pickup':
      return (
        <p className="text-caption">
          {STORE.addressLines.join(', ')}
          <br />
          <span className="text-text-muted">
            {STORE.schedule.days}: {STORE.schedule.hours}
          </span>
        </p>
      );
  }
}

/** СДЭК: город (тот же, что в контактах) и пункт выдачи из справочника города. */
function CdekPickupFields({ onCityChange }: { onCityChange: (city: string) => void }) {
  const { control } = useCheckoutForm();
  const city = useWatch({ control, name: 'city' });
  const pointError = useFieldError('delivery.pickupPointId');
  const points = pickupPointsOf(city).map((point) => ({ value: point.id, label: point.address }));

  return (
    <div className="flex max-w-xs flex-col gap-3">
      <SelectField
        label="Город"
        placeholder="Выберите город"
        options={CITY_OPTIONS}
        variant="underline"
        value={city}
        onValueChange={onCityChange}
      />
      <Controller
        control={control}
        name="delivery.pickupPointId"
        render={({ field }) => (
          <SelectField
            label="Пункт выдачи"
            placeholder={points.length > 0 ? 'Выберите пункт выдачи' : 'Сначала выберите город'}
            options={points}
            variant="underline"
            required
            disabled={points.length === 0}
            name={field.name}
            value={field.value}
            triggerRef={field.ref}
            onBlur={field.onBlur}
            onValueChange={field.onChange}
            error={pointError}
          />
        )}
      />
    </div>
  );
}
