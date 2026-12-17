import {
  CART_ITEM_STATUSES,
  MAX_CART_LINE_QUANTITY,
  type CartItemStatus,
} from '@/shared/constants/cart';
import type { CartItemDataDto } from '@/shared/dto/cart.dto';

/*
 * Данные, которые клиент читает из localStorage: хранилище редактируется вручную и переживает
 * смену формата, поэтому проверяется при чтении. Здесь — функции-гварды без Zod: сторы корзины
 * и избранного грузятся на каждой странице витрины, а Zod (и полный, и Mini — Turbopack
 * подключает его ядро целиком) добавлял ~25–30 КБ gzip клиентского JS (этап 10).
 * Входы сервера по-прежнему проверяет Zod.
 */

/** Позиция корзины в localStorage (ключ liora-cart). */
export type CartItem = CartItemDataDto & { quantity: number; status: CartItemStatus };

type Fields = Record<string, unknown>;

const SLUG_PATTERN = /^[a-z0-9-]+$/;
// только путь на своём сайте: значение уходит в next/image и не должно вести на чужой хост
const LOCAL_PATH_PATTERN = /^\/(?!\/)/;

function isFields(value: unknown): value is Fields {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isInteger(value: unknown, min: number, max = Number.MAX_SAFE_INTEGER): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
}

function isText(value: unknown, minLength: number, maxLength: number): value is string {
  return typeof value === 'string' && value.length >= minLength && value.length <= maxLength;
}

function isAmountOrNull(value: unknown): value is number | null {
  return value === null || isInteger(value, 0);
}

function isLocalPathOrNull(value: unknown): value is string | null {
  return value === null || (isText(value, 1, 500) && LOCAL_PATH_PATTERN.test(value));
}

function isSizeLabelOrNull(value: unknown): value is string | null {
  return value === null || isText(value, 0, 20);
}

function isCartItemStatus(value: unknown): value is CartItemStatus {
  return CART_ITEM_STATUSES.some((status) => status === value);
}

/** id товара или варианта: положительное целое; иначе null. */
export function parseStoredId(value: unknown): number | null {
  return isInteger(value, 1) ? value : null;
}

/** Список из обёртки состояния ({ ids: […] } или { items: […] }); элементы проверяет вызывающий. */
export function parseStoredList(state: unknown, key: 'ids' | 'items'): unknown[] | null {
  if (!isFields(state)) return null;
  const list = state[key];
  return Array.isArray(list) ? list : null;
}

/** Позиция корзины или null; лишние поля отбрасываются. */
export function parseStoredCartItem(value: unknown): CartItem | null {
  if (!isFields(value)) return null;
  const { productId, variantId, slug, name, price, oldPrice, imageSrc, sizeLabel, stock } = value;
  const { quantity, status } = value;
  // корзины, сохранённые до этапа 6, артикула не знают — он придёт с актуализацией
  const sku = value.sku ?? '';

  if (
    !isInteger(productId, 1) ||
    !isInteger(variantId, 1) ||
    !isText(slug, 1, 200) ||
    !SLUG_PATTERN.test(slug) ||
    !isText(sku, 0, 64) ||
    !isText(name, 1, 300) ||
    !isInteger(price, 0) ||
    !isAmountOrNull(oldPrice) ||
    !isLocalPathOrNull(imageSrc) ||
    !isSizeLabelOrNull(sizeLabel) ||
    !isInteger(stock, 0) ||
    !isInteger(quantity, 1, MAX_CART_LINE_QUANTITY) ||
    !isCartItemStatus(status)
  ) {
    return null;
  }

  return {
    productId,
    variantId,
    slug,
    sku,
    name,
    price,
    oldPrice,
    imageSrc,
    sizeLabel,
    stock,
    quantity,
    status,
  };
}
