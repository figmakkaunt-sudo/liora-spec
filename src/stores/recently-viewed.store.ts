import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { useHydrated } from '@/hooks/use-hydrated';
import { localStorageJson, parsePersistedIds, syncAcrossTabs } from '@/stores/persist-storage';

export const RECENTLY_VIEWED_STORAGE_KEY = 'liora-recent';
export const RECENTLY_VIEWED_LIMIT = 8;

type RecentlyViewedState = {
  /** Последний просмотренный — первым */
  ids: readonly number[];
  push: (id: number) => void;
};

type PersistedRecentlyViewed = Pick<RecentlyViewedState, 'ids'>;

/**
 * Недавно просмотренные товары (TECH.md §4.4, §5.3.7), не больше 8.
 * В UI не читать напрямую — только через useRecentlyViewedIds (гидратация).
 */
export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set, get) => ({
      ids: [],
      push: (id) => {
        const { ids } = get();
        if (ids[0] === id) return;
        set({ ids: [id, ...ids.filter((x) => x !== id)].slice(0, RECENTLY_VIEWED_LIMIT) });
      },
    }),
    {
      name: RECENTLY_VIEWED_STORAGE_KEY,
      storage: localStorageJson<PersistedRecentlyViewed>(),
      partialize: (state): PersistedRecentlyViewed => ({ ids: state.ids }),
      merge: (persisted, current) => ({
        ...current,
        ids: parsePersistedIds(persisted, RECENTLY_VIEWED_LIMIT),
      }),
    },
  ),
);

syncAcrossTabs(useRecentlyViewedStore, RECENTLY_VIEWED_STORAGE_KEY);

/** Недавно просмотренные; null — до гидратации. */
export function useRecentlyViewedIds(): readonly number[] | null {
  const hydrated = useHydrated();
  const ids = useRecentlyViewedStore((state) => state.ids);
  return hydrated ? ids : null;
}

export const recentlyViewedActions = {
  push: (id: number) => {
    useRecentlyViewedStore.getState().push(id);
  },
} as const;
