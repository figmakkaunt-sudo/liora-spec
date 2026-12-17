import 'server-only';

import { ConflictError } from '@/server/core/errors';
import { ORDER_STATUS_LABELS } from '@/shared/constants/labels';
import type { OrderStatus } from '@/shared/constants/orders';

/**
 * Допустимые переходы (TECH.md §4.11.3):
 *
 *   new ──► confirmed ──► assembling ──► shipped ──► delivered
 *    │          │              │
 *    └──────────┴──────────────┴──► cancelled
 *
 * Из delivered и cancelled переходов нет; отправленный заказ отменить уже нельзя.
 */
const TRANSITIONS: Readonly<Record<OrderStatus, readonly OrderStatus[]>> = {
  new: ['confirmed', 'cancelled'],
  confirmed: ['assembling', 'cancelled'],
  assembling: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

/** Конечный автомат статусов заказа — единственное место, где описаны переходы. */
export class OrderStatusMachine {
  /** Статусы, в которые можно перевести заказ; пусто — статус конечный. */
  nextStatuses(from: OrderStatus): readonly OrderStatus[] {
    return TRANSITIONS[from];
  }

  canTransition(from: OrderStatus, to: OrderStatus): boolean {
    return TRANSITIONS[from].includes(to);
  }

  isFinal(status: OrderStatus): boolean {
    return TRANSITIONS[status].length === 0;
  }

  /** Недопустимый переход — ConflictError с понятным сообщением. */
  assertTransition(from: OrderStatus, to: OrderStatus): void {
    if (this.canTransition(from, to)) return;
    const fromLabel = ORDER_STATUS_LABELS[from];
    throw new ConflictError(
      this.isFinal(from)
        ? `Заказ в статусе «${fromLabel}» — менять статус больше нельзя`
        : `Нельзя перевести заказ из «${fromLabel}» в «${ORDER_STATUS_LABELS[to]}»`,
    );
  }
}
