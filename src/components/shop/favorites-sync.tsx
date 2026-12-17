'use client';

import { useEffect } from 'react';

import { favoritesActions } from '@/stores/favorites.store';

type FavoritesSyncProps = {
  /** null — гость */
  userId: number | null;
  /** Избранное пользователя с сервера (только товары витрины) */
  ids: readonly number[] | null;
};

/**
 * Стор избранного ↔ сервер (TECH.md §4.6). Вошедшему — его серверный список (гостевой
 * к этому моменту уже объединён с ним в server action входа); после выхода или истечения
 * сессии копия чужого списка очищается.
 */
export function FavoritesSync({ userId, ids }: FavoritesSyncProps) {
  const key = ids?.join(',') ?? '';

  useEffect(() => {
    if (userId === null) {
      favoritesActions.leaveAccount();
      return;
    }
    favoritesActions.syncWithServer(userId, key ? key.split(',').map(Number) : []);
  }, [userId, key]);

  return null;
}
