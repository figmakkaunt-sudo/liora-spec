import { AdminFilters } from '@/components/admin/admin-filters';
import { NativeSelect } from '@/components/admin/native-select';
import { Input } from '@/components/ui/input';
import {
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} from '@/shared/constants/labels';
import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } from '@/shared/constants/orders';
import { ADMIN_ORDERS_PATH } from '@/shared/constants/navigation';
import type { AdminOrdersQuery } from '@/shared/schemas/admin-orders-query';

const STATUS_OPTIONS = ORDER_STATUSES.map((value) => ({
  value,
  label: ORDER_STATUS_LABELS[value],
}));
const METHOD_OPTIONS = PAYMENT_METHODS.map((value) => ({
  value,
  label: PAYMENT_METHOD_LABELS[value].label,
}));
const PAID_OPTIONS = PAYMENT_STATUSES.map((value) => ({
  value,
  label: PAYMENT_STATUS_LABELS[value],
}));

/**
 * Поиск и фильтры заказов (TECH.md §4.11.3): статус, способ и статус оплаты, период по дате
 * заказа (дни — по Москве, границы включительно).
 */
export function OrdersFilters({ query }: { query: AdminOrdersQuery }) {
  return (
    <AdminFilters
      action={ADMIN_ORDERS_PATH}
      label="Поиск и фильтры заказов"
      q={query.q}
      searchLabel="Поиск по номеру заказа, телефону или email"
      searchPlaceholder="Номер, телефон или email"
    >
      <NativeSelect
        name="status"
        aria-label="Статус заказа"
        defaultValue={query.status ?? ''}
        placeholder="Все статусы"
        options={STATUS_OPTIONS}
        className="w-40"
      />
      <NativeSelect
        name="payment"
        aria-label="Способ оплаты"
        defaultValue={query.paymentMethod ?? ''}
        placeholder="Любой способ оплаты"
        options={METHOD_OPTIONS}
        className="w-60"
      />
      <NativeSelect
        name="paid"
        aria-label="Статус оплаты"
        defaultValue={query.paymentStatus ?? ''}
        placeholder="Оплата: любая"
        options={PAID_OPTIONS}
        className="w-40"
      />
      <fieldset className="flex items-center gap-1.5">
        <legend className="sr-only">Период по дате заказа</legend>
        <Input
          type="date"
          name="from"
          defaultValue={query.from ?? ''}
          aria-label="Дата заказа с"
          className="w-36 bg-bg"
        />
        <span aria-hidden="true" className="text-text-muted">
          —
        </span>
        <Input
          type="date"
          name="to"
          defaultValue={query.to ?? ''}
          aria-label="Дата заказа по"
          className="w-36 bg-bg"
        />
      </fieldset>
    </AdminFilters>
  );
}
