import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * false на сервере и во время гидратации, true — после неё (и сразу при клиентской навигации).
 * Данные из localStorage рендерятся только после гидратации — иначе разметка разойдётся
 * с серверной (TECH.md §5.3.7).
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
