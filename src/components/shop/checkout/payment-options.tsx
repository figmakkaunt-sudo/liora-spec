'use client';

import { Banknote, ChartPie, CreditCard, Percent } from 'lucide-react';
import type { ReactNode } from 'react';
import { Controller } from 'react-hook-form';

import { FieldMessage } from '@/components/common/text-field';
import {
  SECTION_TITLE_CLASSES,
  useCheckoutForm,
  useFieldError,
} from '@/components/shop/checkout/checkout-form-context';
import { ChoiceRadio } from '@/components/shop/checkout/choice-radio';
import { RadioGroup } from '@/components/ui/radio-group';
import { paymentStrategy } from '@/shared/checkout/payment-strategies';
import { PAYMENT_METHODS, type PaymentMethod } from '@/shared/constants/orders';

const ICON_PROPS = { size: 18, strokeWidth: 1.25, 'aria-hidden': true } as const;

const PAYMENT_ICONS: Readonly<Record<PaymentMethod, ReactNode>> = {
  cash_on_delivery: <Banknote {...ICON_PROPS} />,
  card_online: <CreditCard {...ICON_PROPS} />,
  installment: <Percent {...ICON_PROPS} />,
  split: <ChartPie {...ICON_PROPS} />,
};

/** Способ оплаты (TECH.md §4.7): выбранный — в рамке с пояснением. Все способы — заглушки. */
export function PaymentOptions() {
  const { control } = useCheckoutForm();
  const error = useFieldError('paymentMethod');

  return (
    <section aria-labelledby="checkout-payment-title" className="flex flex-col gap-4">
      <h2 id="checkout-payment-title" className={SECTION_TITLE_CLASSES}>
        Способ оплаты
      </h2>
      <Controller
        control={control}
        name="paymentMethod"
        render={({ field }) => (
          <RadioGroup
            ref={field.ref}
            name={field.name}
            value={field.value}
            onValueChange={field.onChange}
            aria-labelledby="checkout-payment-title"
            className="gap-0.5"
          >
            {PAYMENT_METHODS.map((method) => {
              const strategy = paymentStrategy(method);
              return (
                <ChoiceRadio
                  key={method}
                  id={`payment-${method}`}
                  value={method}
                  selected={field.value === method}
                  icon={PAYMENT_ICONS[method]}
                  label={strategy.label}
                  framed
                >
                  {/* на фоне accent-soft — цветом text: у text-muted там контраст 4.15:1 */}
                  <p className="text-caption text-text">{strategy.hint}</p>
                </ChoiceRadio>
              );
            })}
          </RadioGroup>
        )}
      />
      <FieldMessage id="checkout-payment-message" error={error} />
    </section>
  );
}
