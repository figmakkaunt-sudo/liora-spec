/**
 * Заказы (TECH.md §4.7, §6.3): перечисления совпадают с CHECK-ограничениями таблицы orders.
 * Подписи — в labels.ts, правила доставки и оплаты — в shared/checkout (стратегии).
 */

export const ORDER_STATUSES = [
  'new',
  'confirmed',
  'assembling',
  'shipped',
  'delivered',
  'cancelled',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ['cash_on_delivery', 'card_online', 'installment', 'split'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ['pending', 'paid', 'refunded'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const DELIVERY_METHODS = ['cdek_pickup', 'courier', 'russian_post', 'store_pickup'] as const;
export type DeliveryMethod = (typeof DELIVERY_METHODS)[number];

/** Тарифы доставки в копейках, пока сумма товаров ниже порога бесплатной доставки */
export const DELIVERY_TARIFFS: Readonly<Record<DeliveryMethod, number>> = {
  cdek_pickup: 350_00,
  courier: 500_00,
  russian_post: 300_00,
  store_pickup: 0,
};

/** Доставка бесплатна, если сумма товаров со скидкой — от 5 000 ₽ */
export const FREE_DELIVERY_THRESHOLD = 5_000_00;

export const ORDER_COMMENT_MAX_LENGTH = 500;

/**
 * Примечание записи истории, когда администратор отметил оплату: статус заказа не меняется,
 * поэтому в записи from_status = to_status (решение заказчика после приёмки этапа 8).
 */
export const PAYMENT_MARKED_NOTE = 'Оплата отмечена';

/** Номер заказа: LR-YYYY-NNNNNN — порядковый в году (по московскому времени) */
export const ORDER_NUMBER_PREFIX = 'LR';
export const ORDER_NUMBER_PATTERN = /^LR-\d{4}-\d{6,}$/;

/** Cookie со ссылкой на последний заказ гостя (TECH.md §4.7): номер и секретный токен */
export const LAST_ORDER_COOKIE_NAME = 'last_order';
