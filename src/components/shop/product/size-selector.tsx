import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';
import type { ProductSizeDto } from '@/shared/dto/catalog.dto';

type SizeSelectorProps = Pick<
  ComponentProps<'div'>,
  'ref' | 'id' | 'aria-labelledby' | 'aria-describedby' | 'className'
> & {
  /** Только варианты с размером */
  sizes: readonly ProductSizeDto[];
  onSelect: (size: ProductSizeDto) => void;
  /** Выбранный вариант; undefined — кнопки без состояния «нажата» (мини-выбор в карточке) */
  selectedId?: number | null;
  size?: 'md' | 'sm';
};

const SIZE_CLASSES = {
  md: 'h-11 min-w-11 px-2',
  sm: 'h-9 min-w-9 px-1.5',
} as const;

/** Кружки размеров (TECH.md §4.4): без остатка — бледные и недоступные, выбранный — заливка. */
export function SizeSelector({
  sizes,
  onSelect,
  selectedId,
  size = 'md',
  className,
  ...groupProps
}: SizeSelectorProps) {
  return (
    <div role="group" className={cn('flex flex-wrap gap-2', className)} {...groupProps}>
      {sizes.map((variant) => {
        const selected = variant.variantId === selectedId;
        const available = variant.stock > 0;
        return (
          <button
            key={variant.variantId}
            type="button"
            aria-pressed={selectedId === undefined ? undefined : selected}
            disabled={!available}
            title={available ? undefined : 'Нет в наличии'}
            onClick={() => {
              onSelect(variant);
            }}
            className={cn(
              'inline-flex items-center justify-center rounded-pill border text-caption transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              SIZE_CLASSES[size],
              selected
                ? 'border-accent bg-accent text-text'
                : 'border-border hover:border-accent-strong',
              'disabled:cursor-not-allowed disabled:border-border-subtle disabled:text-text-muted disabled:opacity-50',
            )}
          >
            {variant.label}
          </button>
        );
      })}
    </div>
  );
}
