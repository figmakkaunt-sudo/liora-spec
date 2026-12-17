import 'server-only';

import { OrderMapper } from '@/server/modules/orders/order.mapper';
import type {
  Order,
  OrderItemView,
  OrderStatusChangeView,
} from '@/server/modules/orders/order.types';
import type { OrderStatus } from '@/shared/constants/orders';
import type {
  AdminOrderDetailsDto,
  AdminOrderHistoryEntryDto,
  AdminOrderListItemDto,
} from '@/shared/dto/admin-orders.dto';

/** Заказ → DTO админки: без токена доступа; детали — поверх DTO покупателя. */
export const AdminOrderMapper = {
  toListItemDto(order: Order): AdminOrderListItemDto {
    return {
      id: order.id,
      number: order.number,
      createdAt: order.createdAt.toISOString(),
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerEmail: order.customerEmail,
      total: order.total,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      deliveryMethod: order.deliveryMethod,
      city: order.city,
      status: order.status,
    };
  },

  toDetailsDto(
    order: Order,
    items: readonly OrderItemView[],
    history: readonly OrderStatusChangeView[],
    nextStatuses: readonly OrderStatus[],
  ): AdminOrderDetailsDto {
    // история покупателя (без авторов) и «можно оплатить» админке не нужны
    const {
      history: _history,
      canPayOnline: _canPayOnline,
      ...details
    } = OrderMapper.toDetailsDto(order, items, []);
    return {
      ...details,
      id: order.id,
      city: order.city,
      userId: order.userId,
      history: history.map((change) => AdminOrderMapper.toHistoryEntryDto(change)),
      nextStatuses: [...nextStatuses],
      canMarkPaid: order.paymentStatus === 'pending' && order.status !== 'cancelled',
    };
  },

  toHistoryEntryDto(change: OrderStatusChangeView): AdminOrderHistoryEntryDto {
    return {
      id: change.id,
      fromStatus: change.fromStatus,
      toStatus: change.toStatus,
      statusChanged: change.fromStatus !== change.toStatus,
      at: change.createdAt.toISOString(),
      author: change.author,
      note: change.note,
    };
  },
} as const;
