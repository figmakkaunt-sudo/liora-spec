import { PAYMENT_METHOD_LABELS } from '@/shared/constants/labels';
import { orderPaymentPath, orderSuccessPath } from '@/shared/constants/navigation';
import type { PaymentMethod } from '@/shared/constants/orders';

/**
 * Способ оплаты (TECH.md §8.2, Open/Closed). Все способы — заглушки (§1.4):
 * «Онлайн оплата» ведёт на страницу-имитацию оплаты, остальные — сразу на страницу успеха.
 */
export abstract class PaymentStrategy {
  abstract readonly method: PaymentMethod;
  /** Заказ можно оплатить на сайте (демо-оплата) */
  readonly payableOnline: boolean = false;

  get label(): string {
    return PAYMENT_METHOD_LABELS[this.method].label;
  }

  /** Пояснение под выбранным способом */
  get hint(): string {
    return PAYMENT_METHOD_LABELS[this.method].hint;
  }

  /** Куда вести покупателя после создания заказа. */
  nextPath(orderNumber: string): string {
    return orderSuccessPath(orderNumber);
  }
}

class CashOnDeliveryPayment extends PaymentStrategy {
  readonly method = 'cash_on_delivery';
}

class CardOnlinePayment extends PaymentStrategy {
  readonly method = 'card_online';
  override readonly payableOnline = true;

  override nextPath(orderNumber: string): string {
    return orderPaymentPath(orderNumber);
  }
}

class InstallmentPayment extends PaymentStrategy {
  readonly method = 'installment';
}

class SplitPayment extends PaymentStrategy {
  readonly method = 'split';
}

const PAYMENT_STRATEGIES: Readonly<Record<PaymentMethod, PaymentStrategy>> = {
  cash_on_delivery: new CashOnDeliveryPayment(),
  card_online: new CardOnlinePayment(),
  installment: new InstallmentPayment(),
  split: new SplitPayment(),
};

export function paymentStrategy(method: PaymentMethod): PaymentStrategy {
  return PAYMENT_STRATEGIES[method];
}
