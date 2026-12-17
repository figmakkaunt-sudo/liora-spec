import { createJSONStorage } from 'zustand/middleware';

import { parseStoredId, parseStoredList } from '@/shared/utils/stored-state';

/**
 * JSON в localStorage. На сервере localStorage нет — createJSONStorage вернёт undefined,
 * и persist просто не будет ничего сохранять.
 */
export function localStorageJson<TState>() {
  return createJSONStorage<TState>(() => localStorage);
}

/**
 * Список id из localStorage: мусор отбрасывается поштучно, повторы — тоже,
 * длина ограничивается. Хранилище мог изменить кто угодно.
 */
export function parsePersistedIds(persisted: unknown, limit: number): number[] {
  const list = parseStoredList(persisted, 'ids') ?? [];
  const ids = list.flatMap((value) => {
    const id = parseStoredId(value);
    return id === null ? [] : [id];
  });
  return [...new Set(ids)].slice(0, limit);
}

type RehydratableStore = { persist: { rehydrate: () => Promise<void> | void } };

/**
 * Другая вкладка изменила хранилище — перечитываем его. Иначе вкладки затирают данные друг
 * друга, а уведомления об изменениях (например, «Цена изменилась») повторяются во второй вкладке.
 * Событие storage приходит только в остальные вкладки; key = null — хранилище очищено целиком.
 */
export function syncAcrossTabs(store: RehydratableStore, key: string): void {
  if (typeof window === 'undefined') return;
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) void store.persist.rehydrate();
  });
}
