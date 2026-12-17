import { formatPrice } from '@/lib/format-price';
import { cn } from '@/lib/utils';

type PriceProps = {
  /** Цена в копейках */
  value: number;
  /** Старая цена в копейках; показывается зачёркнутой, если больше текущей */
  oldValue?: number | null;
  size?: 'card' | 'page';
  className?: string;
};

export function Price({ value, oldValue, size = 'card', className }: PriceProps) {
  const hasDiscount = oldValue != null && oldValue > value;

  return (
    <div className={cn('flex flex-wrap items-baseline gap-x-2.5 gap-y-1', className)}>
      <span
        className={cn(
          'whitespace-nowrap',
          size === 'page'
            ? 'font-display text-price font-medium lg:text-price-lg'
            : 'font-display text-price font-medium',
        )}
      >
        {hasDiscount && <span className="sr-only">Цена со скидкой: </span>}
        {formatPrice(value)}
      </span>
      {hasDiscount && (
        <s className="text-caption whitespace-nowrap text-text-muted">
          <span className="sr-only">Старая цена: </span>
          {formatPrice(oldValue)}
        </s>
      )}
    </div>
  );
}
