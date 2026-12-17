import { z } from 'zod';

import {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  type OrderStatus,
  type PaymentMethod,
  type PaymentStatus,
} from '@/shared/constants/orders';
import { enumValue, isoDate, pageNumber, searchText } from '@/shared/schemas/query-params';

/**
 * Параметры списка заказов админки (TECH.md §4.11.3) в URL:
 * ?q=…&status=…&payment=…&paid=…&from=YYYY-MM-DD&to=YYYY-MM-DD&page=…
 */
export type AdminOrdersQuery = {
  /** Поиск по номеру, телефону или email */
  q: string;
  status: OrderStatus | null;
  paymentMethod: PaymentMethod | null;
  paymentStatus: PaymentStatus | null;
  /** Период по дате заказа (по Москве), границы включительно */
  from: string | null;
  to: string | null;
  page: number;
};

/** Невалидные значения — умолчания; перепутанные границы периода меняются местами. */
export const adminOrdersQuerySchema = z
  .record(z.string(), z.unknown())
  .transform((params): AdminOrdersQuery => {
    let from = isoDate(params.from);
    let to = isoDate(params.to);
    // строки YYYY-MM-DD сравниваются как даты
    if (from && to && from > to) [from, to] = [to, from];
    return {
      q: searchText(params.q),
      status: enumValue(params.status, ORDER_STATUSES),
      paymentMethod: enumValue(params.payment, PAYMENT_METHODS),
      paymentStatus: enumValue(params.paid, PAYMENT_STATUSES),
      from,
      to,
      page: pageNumber(params.page),
    };
  });
