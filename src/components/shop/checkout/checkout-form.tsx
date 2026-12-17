'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';

import { FormError } from '@/components/common/text-field';
import { CHECKOUT_FIELDS } from '@/components/shop/checkout/checkout-form-context';
import { CheckoutSummary } from '@/components/shop/checkout/checkout-summary';
import { CommentField } from '@/components/shop/checkout/comment-field';
import { ContactFields } from '@/components/shop/checkout/contact-fields';
import { DeliveryOptions } from '@/components/shop/checkout/delivery-options';
import { PaymentOptions } from '@/components/shop/checkout/payment-options';
import { applyActionError } from '@/lib/action-form';
import { notifyCartChanges } from '@/lib/cart-notifications';
import { refreshCartAction } from '@/server/actions/cart.actions';
import { createOrderAction } from '@/server/actions/order.actions';
import { LOGIN_PATH } from '@/shared/constants/auth';
import { CHECKOUT_LINK } from '@/shared/constants/navigation';
import { calculateOrderTotals } from '@/shared/pricing/calculate-order-totals';
import type { CartItem } from '@/shared/utils/stored-state';
import { checkoutFormSchema } from '@/shared/schemas/checkout';
import { refreshCart } from '@/stores/cart-refresh';
import { cartActions } from '@/stores/cart.store';

/** Контакты из профиля для автозаполнения (TECH.md §4.7); у гостя — пустые. */
export type CheckoutContactDefaults = { customerName: string; phone: string; email: string };

type CheckoutFormProps = {
  /** Позиции, которые войдут в заказ */
  lines: readonly CartItem[];
  hasExcluded: boolean;
  defaults: CheckoutContactDefaults;
  signedIn: boolean;
  /** Заказ создан: корзина очищается, идёт переход на страницу заказа */
  onPlaced: () => void;
};

/**
 * Форма оформления заказа и «Ваши покупки» (TECH.md §4.7). Desktop — форма слева, покупки
 * справа (sticky); mobile — сначала покупки. Предварительный расчёт — calculateOrderTotals,
 * той же функцией сервер записывает суммы в заказ по ценам из БД.
 */
export function CheckoutForm({
  lines,
  hasExcluded,
  defaults,
  signedIn,
  onPlaced,
}: CheckoutFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      ...defaults,
      city: '',
      paymentMethod: 'cash_on_delivery',
      delivery: { method: 'cdek_pickup', pickupPointId: '', postalCode: '' },
      comment: '',
    },
  });
  const deliveryMethod = useWatch({ control: form.control, name: 'delivery.method' });
  const totals = calculateOrderTotals(lines, deliveryMethod);

  /** Город один на заказ: в контактах и в блоке СДЭК; пункт выдачи — заново. */
  const changeCity = (city: string) => {
    const validate = form.formState.isSubmitted;
    form.setValue('city', city, { shouldDirty: true, shouldValidate: validate });
    form.setValue('delivery.pickupPointId', '', { shouldValidate: false });
    form.clearErrors('delivery.pickupPointId');
  };

  const submit = form.handleSubmit(() => {
    const items = lines.map(({ productId, variantId, quantity }) => ({
      productId,
      variantId,
      quantity,
    }));
    startTransition(async () => {
      // в запросе нет цен: суммы считает сервер
      const result = await createOrderAction({ ...form.getValues(), items });
      if (!result.ok) {
        applyActionError(result.error, form.setError, CHECKOUT_FIELDS);
        // остаток или цена изменились — корзина показывает актуальное
        if (result.error.code === 'OUT_OF_STOCK') {
          const changes = await refreshCart(refreshCartAction);
          if (changes) notifyCartChanges(changes);
        }
        return;
      }
      onPlaced();
      cartActions.clear();
      router.replace(result.data.nextPath);
    });
  });

  return (
    <FormProvider {...form}>
      <div className="mt-8 grid gap-12 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-x-20 xl:gap-x-28">
        <CheckoutSummary
          lines={lines}
          totals={totals}
          hasExcluded={hasExcluded}
          className="lg:sticky lg:top-6 lg:col-start-2 lg:row-start-1 lg:self-start"
        />
        <form
          noValidate
          aria-label="Оформление заказа"
          onSubmit={(event) => {
            void submit(event);
          }}
          className="flex max-w-lg flex-col gap-10 lg:col-start-1 lg:row-start-1"
        >
          <ContactFields onCityChange={changeCity} note={!signedIn && <GuestNote />} />
          <PaymentOptions />
          <DeliveryOptions
            goodsTotal={totals.subtotal - totals.discount}
            onCityChange={changeCity}
          />
          <CommentField />
          <div className="flex flex-col gap-4">
            <FormError message={form.formState.errors.root?.message} />
            <button
              type="submit"
              disabled={pending}
              aria-busy={pending}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-field bg-accent px-10 text-body text-text transition-colors duration-300 ease-out hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-70 sm:w-auto sm:min-w-64 lg:h-14 lg:text-body-lg"
            >
              {pending && (
                <LoaderCircle
                  size={18}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="motion-safe:animate-spin"
                />
              )}
              {pending ? 'Оформляем заказ…' : 'Подтвердить заказ'}
            </button>
          </div>
        </form>
      </div>
    </FormProvider>
  );
}

/** Гостю: войти, чтобы контакты подставились, а заказ попал в ЛК. */
function GuestNote() {
  return (
    <p className="text-caption text-text-muted">
      Уже есть аккаунт?{' '}
      <Link
        href={`${LOGIN_PATH}?returnTo=${encodeURIComponent(CHECKOUT_LINK.href)}`}
        className="text-link underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-ring"
      >
        Войдите
      </Link>
      {' — контакты подставятся, а заказ появится в личном кабинете.'}
    </p>
  );
}
