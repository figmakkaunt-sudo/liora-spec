'use client';

import { useEffect } from 'react';

import { ScriptHeading } from '@/components/common/script-heading';
import { ProductGrid, ProductGridSkeleton } from '@/components/shop/product-grid';
import { useProductCards } from '@/hooks/use-product-cards';
import { recentlyViewedActions, useRecentlyViewedIds } from '@/stores/recently-viewed.store';

const VISIBLE_LIMIT = 4;

type RecentlyViewedProps = {
  /** Текущий товар: запоминается как просмотренный и в блок не попадает */
  currentProductId: number;
};

/**
 * «Недавно просмотренные» (TECH.md §4.4): до 4 последних товаров из стора, без текущего.
 * Карточки подтягиваются server action; снятые с продажи пропускаются.
 */
export function RecentlyViewed({ currentProductId }: RecentlyViewedProps) {
  const ids = useRecentlyViewedIds();
  // все прочие id, а не первые 4: если часть снята с продажи, блок доберёт следующие
  const others = ids?.filter((id) => id !== currentProductId) ?? null;
  const { cards, pending } = useProductCards(others);

  useEffect(() => {
    recentlyViewedActions.push(currentProductId);
  }, [currentProductId]);

  if (!others || others.length === 0) return null;
  const visible = cards.slice(0, VISIBLE_LIMIT);
  if (visible.length === 0 && !pending) return null;

  return (
    <section aria-labelledby="recently-viewed-title" className="mt-section lg:mt-section-lg">
      <ScriptHeading as="h2" id="recently-viewed-title">
        Недавно просмотренные
      </ScriptHeading>
      {visible.length > 0 ? (
        <ProductGrid products={visible} variant="rect" columns={4} className="mt-8 lg:mt-10" />
      ) : (
        <ProductGridSkeleton
          count={Math.min(others.length, VISIBLE_LIMIT)}
          variant="rect"
          columns={4}
          className="mt-8 lg:mt-10"
        />
      )}
    </section>
  );
}
