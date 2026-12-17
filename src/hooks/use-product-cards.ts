import { useEffect, useState } from 'react';

import { getProductCardsAction } from '@/server/actions/catalog.actions';
import type { ProductCardDto } from '@/shared/dto/catalog.dto';
import { PRODUCT_IDS_LIMIT } from '@/shared/constants/catalog';

export type ProductCardsState = {
  /** Карточки в порядке ids; недоступные товары пропущены */
  cards: ProductCardDto[];
  /** Часть карточек ещё грузится */
  pending: boolean;
  failed: boolean;
  /** id, которых нет на витрине: товар снят с продажи или удалён */
  missing: number[];
};

/**
 * Карточки товаров по списку id из стора (избранное, недавно просмотренные).
 * Запрашиваются только новые id: удаление из списка не вызывает повторной загрузки.
 * ids = null — стор ещё не гидратирован.
 */
export function useProductCards(ids: readonly number[] | null): ProductCardsState {
  const [known, setKnown] = useState<ReadonlyMap<number, ProductCardDto | null>>(() => new Map());
  const [failedKey, setFailedKey] = useState<string | null>(null);

  const list = ids ?? [];
  const requestKey = list
    .filter((id) => !known.has(id))
    .slice(0, PRODUCT_IDS_LIMIT)
    .join(',');

  useEffect(() => {
    if (!requestKey) return;
    const requested = requestKey.split(',').map(Number);
    let cancelled = false;
    const fail = () => {
      if (!cancelled) setFailedKey(requestKey);
    };

    getProductCardsAction({ ids: requested }).then((result) => {
      if (cancelled) return;
      if (!result.ok) {
        fail();
        return;
      }
      const found = new Map(result.data.map((card) => [card.id, card]));
      setKnown((previous) => {
        const next = new Map(previous);
        for (const id of requested) next.set(id, found.get(id) ?? null);
        return next;
      });
    }, fail);

    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  const failed = requestKey !== '' && failedKey === requestKey;
  return {
    cards: list.flatMap((id) => {
      const card = known.get(id);
      return card ? [card] : [];
    }),
    pending: ids === null || (requestKey !== '' && !failed),
    failed,
    missing: list.filter((id) => known.get(id) === null),
  };
}
