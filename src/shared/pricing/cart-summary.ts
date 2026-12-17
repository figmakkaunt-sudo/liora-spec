/** Позиция с ценами в копейках. */
export type PricedLine = {
  price: number;
  oldPrice: number | null;
  quantity: number;
};

export type CartSummary = {
  /** Штук товара */
  count: number;
  /** «Сумма заказа» — по старым ценам, до скидки */
  subtotal: number;
  /** «Скидка» — разница старой и текущей цены */
  discount: number;
  /** subtotal − discount, без доставки */
  total: number;
};

/**
 * Итоги корзины по правилам расчёта заказа (TECH.md §4.7), без стоимости доставки:
 * subtotal = Σ (oldPrice ?? price) × qty, discount = Σ (oldPrice − price) × qty.
 * Старая цена учитывается, только если она больше текущей.
 */
export function calculateCartSummary(lines: readonly PricedLine[]): CartSummary {
  let count = 0;
  let subtotal = 0;
  let discount = 0;
  for (const line of lines) {
    const basePrice =
      line.oldPrice !== null && line.oldPrice > line.price ? line.oldPrice : line.price;
    count += line.quantity;
    subtotal += basePrice * line.quantity;
    discount += (basePrice - line.price) * line.quantity;
  }
  return { count, subtotal, discount, total: subtotal - discount };
}
