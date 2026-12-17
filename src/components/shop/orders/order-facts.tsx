import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  DELIVERY_METHOD_LABELS,
} from '@/shared/constants/labels';
import type { OrderDetailsDto } from '@/shared/dto/order.dto';

/** Доставка, оплата и получатель заказа — для страницы успеха и ЛК. */
export function OrderFacts({ order }: { order: OrderDetailsDto }) {
  const facts = [
    {
      term: 'Доставка',
      value: DELIVERY_METHOD_LABELS[order.deliveryMethod],
      detail: order.deliveryDescription,
    },
    {
      term: 'Оплата',
      value: PAYMENT_METHOD_LABELS[order.paymentMethod].label,
      detail: PAYMENT_STATUS_LABELS[order.paymentStatus],
    },
    {
      term: 'Получатель',
      value: order.customerName,
      detail: `${order.customerPhone}, ${order.customerEmail}`,
    },
    ...(order.comment ? [{ term: 'Комментарий', value: order.comment, detail: null }] : []),
  ];

  return (
    <dl className="grid gap-4 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-6">
      {facts.map((fact) => (
        <div key={fact.term} className="contents">
          <dt className="text-caption text-text-muted sm:pt-0.5">{fact.term}</dt>
          <dd className="-mt-3 flex flex-col gap-0.5 break-words sm:mt-0">
            <span>{fact.value}</span>
            {fact.detail && <span className="text-caption text-text-muted">{fact.detail}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
