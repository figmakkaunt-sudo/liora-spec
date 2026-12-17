import type {
  DeliveryMethod,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '@/shared/constants/orders';
import type { OrderTotals } from '@/shared/pricing/calculate-order-totals';

/** Заказы для UI: деньги — копейки, даты — ISO-строки; подписи — из labels.ts. */

/** Ответ оформления заказа: куда вести покупателя дальше */
export type PlacedOrderDto = {
  number: string;
  /** /checkout/pay/… для «Онлайн оплаты», иначе /checkout/success/… */
  nextPath: string;
};

export type OrderItemDto = {
  id: number;
  name: string;
  sku: string;
  /** «16.5», «16 см»; null — без размера */
  sizeLabel: string | null;
  /** Миниатюра на момент заказа */
  imageSrc: string | null;
  /** Ссылка на товар, если он ещё на витрине или в каталоге */
  productSlug: string | null;
  unitPrice: number;
  unitOldPrice: number | null;
  quantity: number;
  lineTotal: number;
};

export type OrderStatusEntryDto = {
  id: number;
  status: OrderStatus;
  at: string;
};

export type OrderListItemDto = {
  number: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  total: number;
  /** Штук товара */
  itemsCount: number;
};

export type OrderDetailsDto = {
  number: string;
  createdAt: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  /** Можно оплатить на сайте сейчас: «Онлайн оплата», не оплачен и не отменён */
  canPayOnline: boolean;
  deliveryMethod: DeliveryMethod;
  /** «Москва, ул. Тверская, 7 (MSK-01)» */
  deliveryDescription: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  comment: string | null;
  items: OrderItemDto[];
  totals: OrderTotals;
  /** История статусов — от создания к последнему */
  history: OrderStatusEntryDto[];
};
