import { cn } from '@/lib/utils';

type CountBadgeProps = {
  /** null — данные ещё не прочитаны из localStorage: счётчик не показывается */
  count: number | null;
  className?: string;
};

/**
 * Счётчик над иконкой шапки. Декоративный: число входит в aria-label кнопки.
 * Появляется после гидратации без сдвига вёрстки — позиционирован поверх иконки.
 */
export function CountBadge({ count, className }: CountBadgeProps) {
  if (!count) return null;
  return (
    <span
      aria-hidden="true"
      className={cn(
        'absolute top-0.5 right-0.5 inline-flex h-4 min-w-4 animate-in items-center justify-center rounded-pill bg-accent px-1 text-badge font-normal text-text tabular-nums duration-200 fade-in-0 zoom-in-75 motion-reduce:animate-none',
        className,
      )}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
}
