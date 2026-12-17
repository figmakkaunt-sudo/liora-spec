import 'server-only';

import type { IOrderRepository } from '@/server/modules/orders/order.repository';
import { ORDER_NUMBER_PREFIX } from '@/shared/constants/orders';

export interface IOrderNumberGenerator {
  /** Следующий номер LR-YYYY-NNNNNN для заказа, созданного в момент date. */
  next(date: Date): string;
}

// Магазин работает по московскому времени: заказ в 01:00 1 января по Москве — уже новый год
const MOSCOW_YEAR = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  timeZone: 'Europe/Moscow',
});

const SEQUENCE_DIGITS = 6;

/**
 * Порядковый номер в году (TECH.md §4.7): LR-2026-000001, LR-2026-000002…
 * Вызывается внутри транзакции создания заказа — номера не повторяются, а колонка
 * orders.number UNIQUE страхует от гонки.
 */
export class OrderNumberGenerator implements IOrderNumberGenerator {
  constructor(private readonly orders: Pick<IOrderRepository, 'findLastNumber'>) {}

  next(date: Date): string {
    const prefix = `${ORDER_NUMBER_PREFIX}-${MOSCOW_YEAR.format(date)}-`;
    const last = this.orders.findLastNumber(prefix);
    const sequence = last ? Number(last.slice(prefix.length)) + 1 : 1;
    return `${prefix}${String(sequence).padStart(SEQUENCE_DIGITS, '0')}`;
  }
}
