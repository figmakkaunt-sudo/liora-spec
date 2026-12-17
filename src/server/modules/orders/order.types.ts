import 'server-only';

import type {
  DeliveryMethod,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '@/shared/constants/orders';
import type { UserRole } from '@/shared/constants/user';

/*
 * Заказ — агрегат из трёх таблиц: orders, order_items (снимок товаров на момент заказа)
 * и order_status_history. Row — строки SQLite, Entity — домен (деньги в копейках).
 */

export type OrderRow = {
  id: number;
  number: string;
  user_id: number | null;
  status: string;
  payment_method: string;
  payment_status: string;
  delivery_method: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  city: string;
  postal_code: string | null;
  delivery_address: string | null;
  pickup_point: string | null;
  comment: string | null;
  subtotal: number;
  discount: number;
  delivery_cost: number;
  total: number;
  created_at: string;
  updated_at: string;
  access_token_hash: string | null;
};

export type Order = {
  id: number;
  /** LR-YYYY-NNNNNN */
  number: string;
  /** null — заказ гостя */
  userId: number | null;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  deliveryMethod: DeliveryMethod;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  city: string;
  postalCode: string | null;
  deliveryAddress: string | null;
  pickupPoint: string | null;
  comment: string | null;
  subtotal: number;
  discount: number;
  deliveryCost: number;
  total: number;
  /** SHA-256 токена из cookie last_order; null — без гостевого доступа */
  accessTokenHash: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type NewOrder = Omit<Order, 'id' | 'createdAt' | 'updatedAt'> & { createdAt: Date };

/** Заказ в списке ЛК: число штук — без загрузки позиций */
export type OrderListEntry = Order & { itemsCount: number };

export type OrderItemRow = {
  id: number;
  order_id: number;
  product_id: number | null;
  variant_id: number | null;
  product_name: string;
  sku: string;
  size: number | null;
  image_path: string | null;
  unit_price: number;
  unit_old_price: number | null;
  quantity: number;
  line_total: number;
};

/** Позиция со ссылкой на товар витрины (если он ещё существует) — для ссылки и подписи размера */
export type OrderItemViewRow = OrderItemRow & {
  product_slug: string | null;
  category_slug: string | null;
};

export type OrderItem = {
  id: number;
  orderId: number;
  productId: number | null;
  variantId: number | null;
  productName: string;
  sku: string;
  size: number | null;
  imagePath: string | null;
  unitPrice: number;
  unitOldPrice: number | null;
  quantity: number;
  lineTotal: number;
};

export type OrderItemView = OrderItem & {
  productSlug: string | null;
  categorySlug: string | null;
};

export type NewOrderItem = Omit<OrderItem, 'id' | 'orderId'>;

export type OrderStatusChangeRow = {
  id: number;
  order_id: number;
  from_status: string | null;
  to_status: string;
  changed_by_user_id: number | null;
  note: string | null;
  created_at: string;
};

export type OrderStatusChange = {
  id: number;
  orderId: number;
  /** null — создание заказа */
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  changedByUserId: number | null;
  note: string | null;
  createdAt: Date;
};

export type NewOrderStatusChange = Omit<OrderStatusChange, 'id'>;

/** Запись истории с автором — для админки (TECH.md §11.2.8: автор и время) */
export type OrderStatusChangeViewRow = OrderStatusChangeRow & {
  author_first_name: string | null;
  author_last_name: string | null;
  author_email: string | null;
  author_role: string | null;
};

export type OrderStatusAuthor = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
};

export type OrderStatusChangeView = OrderStatusChange & { author: OrderStatusAuthor | null };
