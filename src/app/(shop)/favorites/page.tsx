import type { Metadata } from 'next';

import { ScriptHeading } from '@/components/common/script-heading';
import { FavoritesView } from '@/components/shop/favorites/favorites-view';

export const metadata: Metadata = {
  title: 'Избранное',
  robots: { index: false },
};

/** Избранное (TECH.md §4.6): список id — в localStorage, карточки — с сервера. */
export default function FavoritesPage() {
  return (
    <div className="container-shop pt-6 pb-section lg:pt-10 lg:pb-section-lg">
      <ScriptHeading as="h1">Избранное</ScriptHeading>
      <FavoritesView />
    </div>
  );
}
