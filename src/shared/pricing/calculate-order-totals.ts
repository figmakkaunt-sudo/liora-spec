import { deliveryStrategy } from '@/shared/checkout/delivery-strategies';
import type { DeliveryMethod } from '@/shared/constants/orders';
import { calculateCartSummary, type PricedLine } from '@/shared/pricing/cart-summary';

/** Суммы заказа в копейках — одни и те же на чекауте (предпросмотр) и в сохранённом заказе. */
export type OrderTotals = {
  /** «Сумма заказа» — по старым ценам, до скидки */
  subtotal: number;
  /** «Скидка» */
  discount: number;
  /** «Стоимость доставки» */
  deliveryCost: number;
  /** «Итого» = subtotal − discount + deliveryCost */
  total: number;
};

/**
 * Расчёт заказа (TECH.md §4.7): товары — по правилам корзины, доставка — по стратегии способа
 * (от 5 000 ₽ со скидкой — бесплатно). Чистая функция: клиент показывает предварительный расчёт,
 * сервер записывает в заказ результат той же функции по ценам из БД.
 */
export function calculateOrderTotals(
  lines: readonly PricedLine[],
  delivery: DeliveryMethod,
): OrderTotals {
  const goods = calculateCartSummary(lines);
  // без товаров доставлять нечего
  const deliveryCost =
    goods.count === 0 ? 0 : deliveryStrategy(delivery).calculateCost(goods.total);
  return {
    subtotal: goods.subtotal,
    discount: goods.discount,
    deliveryCost,
    total: goods.total + deliveryCost,
  };
}
