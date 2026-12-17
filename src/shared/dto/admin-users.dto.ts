import type { OrderStatus, PaymentStatus } from '@/shared/constants/orders';
import type { UserRole, UserStatus } from '@/shared/constants/user';

/** Пользователи в админке (TECH.md §4.11.4). Хэшей паролей и кодов здесь нет и быть не может. */

export type AdminUserListItemDto = {
  id: number;
  email: string;
  firstName: string;
  lastName: string | null;
  phone: string | null;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  ordersCount: number;
};

/** Заказ в карточке пользователя */
export type AdminUserOrderDto = {
  id: number;
  number: string;
  createdAt: string;
  /** Штук товара */
  itemsCount: number;
  total: number;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
};

export type AdminUserCardDto = AdminUserListItemDto & {
  emailVerifiedAt: string | null;
  orders: AdminUserOrderDto[];
};
