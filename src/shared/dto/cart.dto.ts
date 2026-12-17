/**
 * Снимок товара и варианта для позиции корзины: из него стор рендерит корзину мгновенно,
 * до ответа сервера. Деньги — копейки.
 */
export type CartItemDataDto = {
  productId: number;
  variantId: number;
  slug: string;
  /** Артикул — «Артикул: …» в позиции чекаута */
  sku: string;
  name: string;
  price: number;
  oldPrice: number | null;
  /** Миниатюра 600 px; null — у товара нет фото */
  imageSrc: string | null;
  /** «16.5», «16 см»; null — товар без размера */
  sizeLabel: string | null;
  stock: number;
};

/** Результат актуализации позиции: свежие данные либо «больше не продаётся». */
export type CartLineStateDto =
  | { variantId: number; status: 'available'; data: CartItemDataDto }
  | { variantId: number; status: 'unavailable' };
