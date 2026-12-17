import 'server-only';

import type { AdminUserEntry, User } from '@/server/modules/auth/auth.types';
import type { OrderListEntry } from '@/server/modules/orders/order.types';
import type {
  AdminUserCardDto,
  AdminUserListItemDto,
  AdminUserOrderDto,
} from '@/shared/dto/admin-users.dto';

/** Пользователь → DTO админки. Перечень полей явный: хэш пароля не попадёт сюда даже случайно. */
export const AdminUserMapper = {
  toListItemDto(entry: AdminUserEntry): AdminUserListItemDto {
    return {
      id: entry.id,
      email: entry.email,
      firstName: entry.firstName,
      lastName: entry.lastName,
      phone: entry.phone,
      role: entry.role,
      status: entry.status,
      createdAt: entry.createdAt.toISOString(),
      ordersCount: entry.ordersCount,
    };
  },

  toCardDto(user: User, orders: readonly OrderListEntry[]): AdminUserCardDto {
    return {
      ...AdminUserMapper.toListItemDto({ ...user, ordersCount: orders.length }),
      emailVerifiedAt: user.emailVerifiedAt?.toISOString() ?? null,
      orders: orders.map((order) => AdminUserMapper.toOrderDto(order)),
    };
  },

  toOrderDto(order: OrderListEntry): AdminUserOrderDto {
    return {
      id: order.id,
      number: order.number,
      createdAt: order.createdAt.toISOString(),
      itemsCount: order.itemsCount,
      total: order.total,
      paymentStatus: order.paymentStatus,
      status: order.status,
    };
  },
} as const;
