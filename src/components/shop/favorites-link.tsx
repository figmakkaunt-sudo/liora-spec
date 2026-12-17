'use client';

import { Heart } from 'lucide-react';
import Link from 'next/link';

import { CountBadge } from '@/components/common/count-badge';
import { ICON_BUTTON_CLASSES, ICON_PROPS } from '@/components/common/icon-button';
import { ITEM_FORMS, pluralize } from '@/lib/pluralize';
import { cn } from '@/lib/utils';
import { FAVORITES_LINK } from '@/shared/constants/navigation';
import { useFavoritesCount } from '@/stores/favorites.store';

/** «Избранное» в шапке со счётчиком (TECH.md §4.1, §4.6). */
export function FavoritesLink({ className }: { className?: string }) {
  const count = useFavoritesCount();

  return (
    <Link
      href={FAVORITES_LINK.href}
      aria-label={favoritesLabel(count)}
      className={cn(ICON_BUTTON_CLASSES, className)}
    >
      <Heart {...ICON_PROPS} />
      <CountBadge count={count} />
    </Link>
  );
}

export function favoritesLabel(count: number | null): string {
  return count
    ? `${FAVORITES_LINK.label}, ${String(count)} ${pluralize(count, ITEM_FORMS)}`
    : FAVORITES_LINK.label;
}
