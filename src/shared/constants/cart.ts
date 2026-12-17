/** Ограничения корзины (TECH.md §4.5). Общие для клиента (стор) и сервера (схемы, заказ). */

/** Не больше 10 штук одной позиции — и не больше остатка варианта */
export const MAX_CART_LINE_QUANTITY = 10;

/** Разных позиций в корзине: ограничивает размер запроса актуализации */
export const MAX_CART_LINES = 50;

/** available — товар продаётся; unavailable — снят с продажи или удалён (исключается из заказа) */
export const CART_ITEM_STATUSES = ['available', 'unavailable'] as const;
export type CartItemStatus = (typeof CART_ITEM_STATUSES)[number];
