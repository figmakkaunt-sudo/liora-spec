import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { useHydrated } from '@/hooks/use-hydrated';
import type { CartItemDataDto, CartLineStateDto } from '@/shared/dto/cart.dto';
import type { CartItem } from '@/shared/utils/stored-state';
import {
  addItem,
  applyRefresh,
  countItems,
  parsePersistedCart,
  removeItem,
  setItemQuantity,
  type AddToCartResult,
  type CartRefreshChanges,
} from '@/stores/cart-items';
import { localStorageJson, syncAcrossTabs } from '@/stores/persist-storage';

export const CART_STORAGE_KEY = 'liora-cart';

type CartState = {
  items: readonly CartItem[];
  add: (data: CartItemDataDto) => AddToCartResult;
  remove: (variantId: number) => void;
  setQuantity: (variantId: number, quantity: number) => void;
  clear: () => void;
  applyRefresh: (states: readonly CartLineStateDto[]) => CartRefreshChanges;
};

type PersistedCart = Pick<CartState, 'items'>;

/**
 * Корзина (TECH.md §4.5, §5.3.7): { productId, variantId, quantity } + кэш отображения.
 * В UI не читать напрямую — только через useCartItems/useCartCount (гидратация).
 */
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (data) => {
        const { items, result } = addItem(get().items, data);
        set({ items });
        return result;
      },
      remove: (variantId) => {
        set({ items: removeItem(get().items, variantId) });
      },
      setQuantity: (variantId, quantity) => {
        set({ items: setItemQuantity(get().items, variantId, quantity) });
      },
      clear: () => {
        set({ items: [] });
      },
      applyRefresh: (states) => {
        const { items, changes } = applyRefresh(get().items, states);
        set({ items });
        return changes;
      },
    }),
    {
      name: CART_STORAGE_KEY,
      storage: localStorageJson<PersistedCart>(),
      partialize: (state): PersistedCart => ({ items: state.items }),
      merge: (persisted, current) => ({ ...current, items: parsePersistedCart(persisted) }),
    },
  ),
);

syncAcrossTabs(useCartStore, CART_STORAGE_KEY);

/** Позиции корзины; null — до гидратации (localStorage ещё нельзя показывать). */
export function useCartItems(): readonly CartItem[] | null {
  const hydrated = useHydrated();
  const items = useCartStore((state) => state.items);
  return hydrated ? items : null;
}

/** Штук в корзине для счётчика; null — до гидратации. */
export function useCartCount(): number | null {
  const hydrated = useHydrated();
  const count = useCartStore((state) => countItems(state.items));
  return hydrated ? count : null;
}

/** Изменения корзины из обработчиков событий — без подписки на состояние. */
export const cartActions = {
  add: (data: CartItemDataDto) => useCartStore.getState().add(data),
  remove: (variantId: number) => {
    useCartStore.getState().remove(variantId);
  },
  setQuantity: (variantId: number, quantity: number) => {
    useCartStore.getState().setQuantity(variantId, quantity);
  },
  clear: () => {
    useCartStore.getState().clear();
  },
  /** Текущие позиции для расчётов в обработчиках (не для рендера) */
  snapshot: () => useCartStore.getState().items,
} as const;
