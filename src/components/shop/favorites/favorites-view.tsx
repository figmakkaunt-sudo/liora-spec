'use client';

import { Heart } from 'lucide-react';
import { useEffect } from 'react';

import { EmptyState } from '@/components/common/empty-state';
import { OvalButton } from '@/components/common/oval-button';
import { ProductGrid, ProductGridSkeleton } from '@/components/shop/product-grid';
import { useProductCards } from '@/hooks/use-product-cards';
import { CATALOG_PATH } from '@/shared/constants/navigation';
import { favoritesActions, useFavoriteIds } from '@/stores/favorites.store';

/**
 * Страница избранного (TECH.md §4.6): id из стора, карточки — server action.
 * Снятые с продажи товары убираются из списка, чтобы счётчик в шапке совпадал с сеткой.
 */
export function FavoritesView() {
  const ids = useFavoriteIds();
  const { cards, pending, failed, missing } = useProductCards(ids);
  const missingKey = missing.join(',');

  useEffect(() => {
    if (!missingKey) return;
    const gone = new Set(missingKey.split(',').map(Number));
    favoritesActions.replaceAll(favoritesActions.snapshot().filter((id) => !gone.has(id)));
  }, [missingKey]);

  if (ids === null || (pending && cards.length === 0)) {
    return (
      <ProductGridSkeleton
        count={ids ? Math.min(ids.length, 8) : 4}
        columns={4}
        className="mt-8 lg:mt-10"
      />
    );
  }

  if (ids.length === 0 || (cards.length === 0 && !failed)) {
    return (
      <EmptyState
        title="В избранном пока пусто"
        description="Нажмите на сердечко на карточке товара, чтобы сохранить его здесь"
        icon={<Heart strokeWidth={1.25} aria-hidden="true" />}
        action={<OvalButton href={CATALOG_PATH}>В каталог</OvalButton>}
      />
    );
  }

  return (
    <>
      {failed && (
        <p role="alert" className="mt-6 text-danger">
          Не удалось загрузить часть товаров. Обновите страницу.
        </p>
      )}
      <ProductGrid products={cards} columns={4} aboveFoldCount={4} className="mt-8 lg:mt-10" />
    </>
  );
}
