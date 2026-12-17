import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { useHydrated } from '@/hooks/use-hydrated';
import { PRODUCT_IDS_LIMIT } from '@/shared/constants/catalog';
import { parseStoredId } from '@/shared/utils/stored-state';
import { localStorageJson, parsePersistedIds, syncAcrossTabs } from '@/stores/persist-storage';

export const FAVORITES_STORAGE_KEY = 'liora-favorites';

type FavoritesState = {
  /** Свежедобавленные — первыми */
  ids: readonly number[];
  /**
   * Чей список: null — гостя (хранится только здесь), id — копия серверного избранного
   * этого пользователя (TECH.md §4.6). Гостевой список при входе уходит на сервер.
   */
  ownerId: number | null;
  /** true — товар добавлен, false — убран */
  toggle: (id: number) => boolean;
  has: (id: number) => boolean;
  replaceAll: (ids: readonly number[]) => void;
  /** Список пользователя с сервера: после входа или при загрузке страницы */
  syncWithServer: (userId: number, ids: readonly number[]) => void;
  /** Пользователь вышел (или сессия истекла): его копия очищается, гостевой список — пуст */
  leaveAccount: () => void;
};

type PersistedFavorites = Pick<FavoritesState, 'ids' | 'ownerId'>;

const uniqueIds = (ids: readonly number[]) => [...new Set(ids)].slice(0, PRODUCT_IDS_LIMIT);

/**
 * Избранное (TECH.md §4.6, §5.3.7). Гость — только localStorage; авторизованный — копия
 * серверного списка, изменения уходят на сервер (useToggleFavorite).
 * В UI не читать напрямую — только через useFavoriteIds/useIsFavorite (гидратация).
 */
export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      ids: [],
      ownerId: null,
      toggle: (id) => {
        const { ids } = get();
        const added = !ids.includes(id);
        // список ограничен тем, сколько карточек отдаёт сервер за один запрос
        set({
          ids: added ? [id, ...ids].slice(0, PRODUCT_IDS_LIMIT) : ids.filter((x) => x !== id),
        });
        return added;
      },
      has: (id) => get().ids.includes(id),
      replaceAll: (ids) => {
        set({ ids: uniqueIds(ids) });
      },
      syncWithServer: (userId, ids) => {
        set({ ownerId: userId, ids: uniqueIds(ids) });
      },
      leaveAccount: () => {
        if (get().ownerId !== null) set({ ownerId: null, ids: [] });
      },
    }),
    {
      name: FAVORITES_STORAGE_KEY,
      storage: localStorageJson<PersistedFavorites>(),
      partialize: (state): PersistedFavorites => ({ ids: state.ids, ownerId: state.ownerId }),
      merge: (persisted, current) => ({
        ...current,
        ids: parsePersistedIds(persisted, PRODUCT_IDS_LIMIT),
        ownerId: parseOwnerId(persisted),
      }),
    },
  ),
);

function parseOwnerId(persisted: unknown): number | null {
  if (typeof persisted !== 'object' || persisted === null || !('ownerId' in persisted)) return null;
  return parseStoredId(persisted.ownerId);
}

syncAcrossTabs(useFavoritesStore, FAVORITES_STORAGE_KEY);

/** id избранных товаров; null — до гидратации. */
export function useFavoriteIds(): readonly number[] | null {
  const hydrated = useHydrated();
  const ids = useFavoritesStore((state) => state.ids);
  return hydrated ? ids : null;
}

/** Число избранных для счётчика; null — до гидратации. */
export function useFavoritesCount(): number | null {
  const hydrated = useHydrated();
  const count = useFavoritesStore((state) => state.ids.length);
  return hydrated ? count : null;
}

/** Товар в избранном; до гидратации — false, как в серверной разметке. */
export function useIsFavorite(id: number): boolean {
  const hydrated = useHydrated();
  const active = useFavoritesStore((state) => state.ids.includes(id));
  return hydrated && active;
}

export const favoritesActions = {
  toggle: (id: number) => useFavoritesStore.getState().toggle(id),
  replaceAll: (ids: readonly number[]) => {
    useFavoritesStore.getState().replaceAll(ids);
  },
  syncWithServer: (userId: number, ids: readonly number[]) => {
    useFavoritesStore.getState().syncWithServer(userId, ids);
  },
  leaveAccount: () => {
    useFavoritesStore.getState().leaveAccount();
  },
  /** Текущий список для расчётов в обработчиках (не для рендера) */
  snapshot: () => useFavoritesStore.getState().ids,
  /** Чей список сейчас в сторе (не для рендера) */
  ownerId: () => useFavoritesStore.getState().ownerId,
  /** Избранное гостя для объединения при входе; копию чужого аккаунта не отправляем */
  guestIds: (): number[] => {
    const { ids, ownerId } = useFavoritesStore.getState();
    return ownerId === null ? [...ids] : [];
  },
} as const;
