import 'server-only';

import { fromSqlDateTime, toEnumValue, toSqlDateTime } from '@/server/db/sql-values';
import type {
  NewOrder,
  NewOrderItem,
  NewOrderStatusChange,
  Order,
  OrderItemRow,
  OrderItemView,
  OrderItemViewRow,
  OrderListEntry,
  OrderRow,
  OrderStatusChange,
  OrderStatusChangeRow,
  OrderStatusChangeView,
  OrderStatusChangeViewRow,
} from '@/server/modules/orders/order.types';
import { deliveryStrategy } from '@/shared/checkout/delivery-strategies';
import { paymentStrategy } from '@/shared/checkout/payment-strategies';
import { sizeLabel } from '@/shared/constants/labels';
import {
  DELIVERY_METHODS,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
} from '@/shared/constants/orders';
import { USER_ROLES } from '@/shared/constants/user';
import type { OrderDetailsDto, OrderItemDto, OrderListItemDto } from '@/shared/dto/order.dto';
import { fullName } from '@/shared/utils/full-name';

export type OrderInsertRow = Omit<OrderRow, 'id' | 'updated_at'>;
export type OrderItemInsertRow = Omit<OrderItemRow, 'id'>;
export type OrderStatusChangeInsertRow = Omit<OrderStatusChangeRow, 'id'>;

export const OrderMapper = {
  toEntity(row: OrderRow): Order {
    return {
      id: row.id,
      number: row.number,
      userId: row.user_id,
      status: toEnumValue(row.status, ORDER_STATUSES, 'orders.status'),
      paymentMethod: toEnumValue(row.payment_method, PAYMENT_METHODS, 'orders.payment_method'),
      paymentStatus: toEnumValue(row.payment_status, PAYMENT_STATUSES, 'orders.payment_status'),
      deliveryMethod: toEnumValue(row.delivery_method, DELIVERY_METHODS, 'orders.delivery_method'),
      customerName: row.customer_name,
      customerPhone: row.customer_phone,
      customerEmail: row.customer_email,
      city: row.city,
      postalCode: row.postal_code,
      deliveryAddress: row.delivery_address,
      pickupPoint: row.pickup_point,
      comment: row.comment,
      subtotal: row.subtotal,
      discount: row.discount,
      deliveryCost: row.delivery_cost,
      total: row.total,
      accessTokenHash: row.access_token_hash,
      createdAt: fromSqlDateTime(row.created_at),
      updatedAt: fromSqlDateTime(row.updated_at),
    };
  },

  toInsertRow(data: NewOrder): OrderInsertRow {
    return {
      number: data.number,
      user_id: data.userId,
      status: data.status,
      payment_method: data.paymentMethod,
      payment_status: data.paymentStatus,
      delivery_method: data.deliveryMethod,
      customer_name: data.customerName,
      customer_phone: data.customerPhone,
      customer_email: data.customerEmail,
      city: data.city,
      postal_code: data.postalCode,
      delivery_address: data.deliveryAddress,
      pickup_point: data.pickupPoint,
      comment: data.comment,
      subtotal: data.subtotal,
      discount: data.discount,
      delivery_cost: data.deliveryCost,
      total: data.total,
      access_token_hash: data.accessTokenHash,
      created_at: toSqlDateTime(data.createdAt),
    };
  },

  toListItemDto(entry: OrderListEntry): OrderListItemDto {
    return {
      number: entry.number,
      createdAt: entry.createdAt.toISOString(),
      status: entry.status,
      paymentStatus: entry.paymentStatus,
      total: entry.total,
      itemsCount: entry.itemsCount,
    };
  },

  /** Заказ для страницы успеха, ЛК и письма: без токена доступа и id пользователя. */
  toDetailsDto(
    order: Order,
    items: readonly OrderItemView[],
    history: readonly OrderStatusChange[],
  ): OrderDetailsDto {
    const destination = {
      postalCode: order.postalCode,
      address: order.deliveryAddress,
      pickupPoint: order.pickupPoint,
    };
    return {
      number: order.number,
      createdAt: order.createdAt.toISOString(),
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      canPayOnline:
        paymentStrategy(order.paymentMethod).payableOnline &&
        order.paymentStatus === 'pending' &&
        order.status !== 'cancelled',
      deliveryMethod: order.deliveryMethod,
      deliveryDescription: deliveryStrategy(order.deliveryMethod).describe(destination, order.city),
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerEmail: order.customerEmail,
      comment: order.comment,
      items: items.map((item) => OrderItemMapper.toDto(item)),
      totals: {
        subtotal: order.subtotal,
        discount: order.discount,
        deliveryCost: order.deliveryCost,
        total: order.total,
      },
      // покупателю — только смены статуса; отметка оплаты (статус тот же) видна в админке
      history: history
        .filter((change) => change.fromStatus !== change.toStatus)
        .map((change) => ({
          id: change.id,
          status: change.toStatus,
          at: change.createdAt.toISOString(),
        })),
    };
  },
} as const;

export const OrderItemMapper = {
  toView(row: OrderItemViewRow): OrderItemView {
    return {
      id: row.id,
      orderId: row.order_id,
      productId: row.product_id,
      variantId: row.variant_id,
      productName: row.product_name,
      sku: row.sku,
      size: row.size,
      imagePath: row.image_path,
      unitPrice: row.unit_price,
      unitOldPrice: row.unit_old_price,
      quantity: row.quantity,
      lineTotal: row.line_total,
      productSlug: row.product_slug,
      categorySlug: row.category_slug,
    };
  },

  toInsertRow(orderId: number, item: NewOrderItem): OrderItemInsertRow {
    return {
      order_id: orderId,
      product_id: item.productId,
      variant_id: item.variantId,
      product_name: item.productName,
      sku: item.sku,
      size: item.size,
      image_path: item.imagePath,
      unit_price: item.unitPrice,
      unit_old_price: item.unitOldPrice,
      quantity: item.quantity,
      line_total: item.lineTotal,
    };
  },

  toDto(item: OrderItemView): OrderItemDto {
    return {
      id: item.id,
      name: item.productName,
      sku: item.sku,
      sizeLabel: item.size === null ? null : sizeLabel(item.categorySlug, item.size),
      imageSrc: item.imagePath,
      productSlug: item.productSlug,
      unitPrice: item.unitPrice,
      unitOldPrice: item.unitOldPrice,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
    };
  },
} as const;

export const OrderStatusChangeMapper = {
  toEntity(row: OrderStatusChangeRow): OrderStatusChange {
    return {
      id: row.id,
      orderId: row.order_id,
      fromStatus:
        row.from_status === null
          ? null
          : toEnumValue(row.from_status, ORDER_STATUSES, 'order_status_history.from_status'),
      toStatus: toEnumValue(row.to_status, ORDER_STATUSES, 'order_status_history.to_status'),
      changedByUserId: row.changed_by_user_id,
      note: row.note,
      createdAt: fromSqlDateTime(row.created_at),
    };
  },

  /** Автор — из LEFT JOIN users; нет строки пользователя (гость, сид, удалён) — null. */
  toView(row: OrderStatusChangeViewRow): OrderStatusChangeView {
    const { author_first_name, author_last_name, author_email, author_role, ...change } = row;
    const authorId = change.changed_by_user_id;
    const author =
      authorId !== null && author_first_name !== null && author_email !== null && author_role
        ? {
            id: authorId,
            name: fullName(author_first_name, author_last_name),
            email: author_email,
            role: toEnumValue(author_role, USER_ROLES, 'users.role'),
          }
        : null;
    return { ...OrderStatusChangeMapper.toEntity(change), author };
  },

  toInsertRow(data: NewOrderStatusChange): OrderStatusChangeInsertRow {
    return {
      order_id: data.orderId,
      from_status: data.fromStatus,
      to_status: data.toStatus,
      changed_by_user_id: data.changedByUserId,
      note: data.note,
      created_at: toSqlDateTime(data.createdAt),
    };
  },
} as const;
