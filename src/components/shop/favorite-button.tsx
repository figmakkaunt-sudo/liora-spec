'use client';

import { Heart } from 'lucide-react';

import { useToggleFavorite } from '@/hooks/use-toggle-favorite';
import { cn } from '@/lib/utils';
import { useIsFavorite } from '@/stores/favorites.store';

type FavoriteButtonProps = {
  productId: number;
  productName: string;
  /** icon — «сердце» в карточке сетки; text — «В избранное» на странице товара */
  variant: 'icon' | 'text';
  className?: string;
};

/** Переключатель избранного (TECH.md §4.3.3, §4.4): «сердце» заполняется у товара в избранном. */
export function FavoriteButton({
  productId,
  productName,
  variant,
  className,
}: FavoriteButtonProps) {
  const active = useIsFavorite(productId);
  const toggleFavorite = useToggleFavorite();
  const heart = (
    <Heart
      size={variant === 'icon' ? 18 : 20}
      strokeWidth={1.25}
      aria-hidden="true"
      className={cn('transition-colors duration-200', active && 'fill-accent text-link')}
    />
  );
  const toggle = () => {
    toggleFavorite(productId);
  };

  if (variant === 'icon') {
    return (
      <button
        type="button"
        aria-pressed={active}
        aria-label={`В избранное: ${productName}`}
        onClick={toggle}
        className={className}
      >
        {heart}
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={toggle}
      className={cn(
        'inline-flex items-center gap-2 py-2 transition-colors hover:text-link focus-visible:outline-2 focus-visible:outline-ring',
        className,
      )}
    >
      {heart}
      {active ? 'В избранном' : 'В избранное'}
    </button>
  );
}
