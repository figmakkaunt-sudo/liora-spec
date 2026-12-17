import { useCallback } from 'react';
import { toast } from '@/lib/toast';

import { setFavoriteAction } from '@/server/actions/account.actions';
import { favoritesActions } from '@/stores/favorites.store';

/**
 * «Сердце» (TECH.md §4.6): у гостя — только локальный список; у авторизованного —
 * сразу в интерфейсе и на сервер, при ошибке изменение откатывается.
 */
export function useToggleFavorite() {
  return useCallback((productId: number) => {
    const added = favoritesActions.toggle(productId);
    if (favoritesActions.ownerId() === null) return;

    const revert = (message: string) => {
      favoritesActions.toggle(productId);
      toast.error(message);
    };
    setFavoriteAction({ productId, active: added }).then(
      (result) => {
        if (result.ok) return;
        revert(
          result.error.code === 'UNAUTHORIZED'
            ? 'Сессия истекла — войдите снова, чтобы сохранить избранное'
            : result.error.message,
        );
      },
      () => {
        revert('Не удалось сохранить избранное. Проверьте подключение');
      },
    );
  }, []);
}
