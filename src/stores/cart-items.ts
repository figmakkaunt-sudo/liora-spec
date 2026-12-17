import { MAX_CART_LINE_QUANTITY, MAX_CART_LINES } from '@/shared/constants/cart';
import type { ProductSizeDto } from '@/shared/dto/catalog.dto';
import type { CartItemDataDto, CartLineStateDto } from '@/shared/dto/cart.dto';
import { calculateCartSummary, type CartSummary } from '@/shared/pricing/cart-summary';
import { parseStoredCartItem, parseStoredList, type CartItem } from '@/shared/utils/stored-state';

/*
 * Чистая логика корзины: стор только хранит результат. Позиция определяется вариантом —
 * variantId уникален во всём каталоге.
 */

/** Сколько штук можно положить: не больше остатка и не больше 10 (TECH.md §4.5). */
export function maxQuantityOf(item: Pick<CartItem, 'stock' | 'status'>): number {
  return item.status === 'available' ? Math.min(item.stock, MAX_CART_LINE_QUANTITY) : 0;
}

/** Позиция попадёт в заказ: товар продаётся и есть в наличии. */
export function isPurchasable(item: CartItem): boolean {
  return maxQuantityOf(item) > 0;
}

export type AddToCartResult =
  | { status: 'added'; quantity: number }
  | { status: 'limit'; max: number }
  | { status: 'out_of_stock' }
  | { status: 'cart_full' };

type Items = readonly CartItem[];

/** +1 штука варианта; снимок товара обновляет кэш позиции. Новая позиция — в начало. */
export function addItem(
  items: Items,
  data: CartItemDataDto,
): { items: Items; result: AddToCartResult } {
  const max = Math.min(data.stock, MAX_CART_LINE_QUANTITY);
  if (max <= 0) return { items, result: { status: 'out_of_stock' } };

  const existing = items.find((item) => item.variantId === data.variantId);
  if (!existing) {
    if (items.length >= MAX_CART_LINES) return { items, result: { status: 'cart_full' } };
    return {
      items: [{ ...data, quantity: 1, status: 'available' }, ...items],
      result: { status: 'added', quantity: 1 },
    };
  }

  const quantity = Math.min(existing.quantity + 1, max);
  return {
    items: replaceItem(items, { ...existing, ...data, status: 'available', quantity }),
    result: existing.quantity >= max ? { status: 'limit', max } : { status: 'added', quantity },
  };
}

/** Количество в пределах 1…max; у недоступной позиции не меняется. */
export function setItemQuantity(items: Items, variantId: number, quantity: number): Items {
  const item = items.find((candidate) => candidate.variantId === variantId);
  if (!item) return items;
  const max = maxQuantityOf(item);
  if (max === 0 || !Number.isInteger(quantity)) return items;
  const next = Math.min(Math.max(quantity, 1), max);
  return next === item.quantity ? items : replaceItem(items, { ...item, quantity: next });
}

export function removeItem(items: Items, variantId: number): Items {
  return items.filter((item) => item.variantId !== variantId);
}

/**
 * Что изменилось после актуализации — для тостов. Сообщается только новое: кэш позиции
 * обновляется, и тот же ответ сервера второй раз изменений не даёт.
 */
export type CartRefreshChanges = {
  priceChanged: { name: string; from: number; to: number }[];
  /** Закончились или сняты с продажи — были доступны до актуализации */
  becameUnavailable: string[];
  quantityReduced: { name: string; quantity: number }[];
};

/**
 * Применяет ответ сервера: свежие цены и остатки, отметка недоступных позиций,
 * количество прижимается к остатку. Позиции, добавленные во время запроса, не трогаются.
 * Пока позицию нельзя купить, в кэше остаётся последняя цена, которую видел покупатель:
 * если она изменится, тост «Цена изменилась» появится, когда товар вернётся в продажу.
 */
export function applyRefresh(
  items: Items,
  states: readonly CartLineStateDto[],
): { items: Items; changes: CartRefreshChanges } {
  const byVariant = new Map(states.map((state) => [state.variantId, state]));
  const changes: CartRefreshChanges = {
    priceChanged: [],
    becameUnavailable: [],
    quantityReduced: [],
  };

  const next = items.map((item): CartItem => {
    const state = byVariant.get(item.variantId);
    if (!state) return item;
    const wasPurchasable = isPurchasable(item);

    if (state.status === 'unavailable' || state.data.productId !== item.productId) {
      if (wasPurchasable) changes.becameUnavailable.push(item.name);
      return { ...item, status: 'unavailable' };
    }

    const updated: CartItem = { ...item, ...state.data, status: 'available' };
    const max = maxQuantityOf(updated);
    if (max === 0) {
      if (wasPurchasable) changes.becameUnavailable.push(updated.name);
      return { ...updated, price: item.price, oldPrice: item.oldPrice };
    }
    if (updated.price !== item.price) {
      changes.priceChanged.push({ name: updated.name, from: item.price, to: updated.price });
    }
    if (updated.quantity > max) {
      changes.quantityReduced.push({ name: updated.name, quantity: max });
      return { ...updated, quantity: max };
    }
    return updated;
  });

  return { items: next, changes };
}

/** Штук в корзине — для счётчика в шапке (все позиции, включая недоступные). */
export function countItems(items: Items): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

/** Итоги только по позициям, которые попадут в заказ. */
export function summarizeCart(items: Items): CartSummary {
  return calculateCartSummary(items.filter(isPurchasable));
}

/** Товар, который кладут в корзину: из карточки в сетке или со страницы товара. */
export type CartProductInfo = {
  id: number;
  slug: string;
  sku: string;
  name: string;
  price: number;
  oldPrice: number | null;
  imageSrc: string | null;
};

export function toCartItemData(product: CartProductInfo, variant: ProductSizeDto): CartItemDataDto {
  return {
    productId: product.id,
    variantId: variant.variantId,
    slug: product.slug,
    sku: product.sku,
    name: product.name,
    price: product.price,
    oldPrice: product.oldPrice,
    imageSrc: product.imageSrc,
    sizeLabel: variant.size === null ? null : variant.label,
    stock: variant.stock,
  };
}

/** Позиции из localStorage: невалидные и повторяющиеся отбрасываются. */
export function parsePersistedCart(persisted: unknown): CartItem[] {
  const list = parseStoredList(persisted, 'items') ?? [];
  const seen = new Set<number>();
  const items: CartItem[] = [];
  for (const value of list) {
    const item = parseStoredCartItem(value);
    if (!item || seen.has(item.variantId)) continue;
    seen.add(item.variantId);
    items.push(item);
  }
  return items.slice(0, MAX_CART_LINES);
}

function replaceItem(items: Items, updated: CartItem): Items {
  return items.map((item) => (item.variantId === updated.variantId ? updated : item));
}
