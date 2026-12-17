import { cn } from '@/lib/utils';
import { ORDER_STATUS_LABELS } from '@/shared/constants/labels';
import type { OrderStatus } from '@/shared/constants/orders';

/** Цвет точки статуса; сам текст — цветом text (у success на белом контраст 3.77:1) */
const DOT_CLASSES: Readonly<Record<OrderStatus, string>> = {
  new: 'bg-accent-strong',
  confirmed: 'bg-link',
  assembling: 'bg-accent',
  shipped: 'bg-link',
  delivered: 'bg-success',
  cancelled: 'bg-danger',
};

/**
 * Статус заказа: тёмный текст на тёплой подложке и цветная точка (TECH.md §4.9) — один и тот же
 * в ЛК и в админке (решение заказчика).
 */
export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-pill bg-surface-warm px-2.5 py-1 text-caption whitespace-nowrap text-text',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn('size-1.5 shrink-0 rounded-pill', DOT_CLASSES[status])}
      />
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}
