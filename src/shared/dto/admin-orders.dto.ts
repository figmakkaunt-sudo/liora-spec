import type {
  DeliveryMethod,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '@/shared/constants/orders';
import type { UserRole } from '@/shared/constants/user';
import type { OrderDetailsDto } from '@/shared/dto/order.dto';

/** Заказы в админке (TECH.md §4.11.3): деньги — копейки, даты — ISO-строки. */

export type AdminOrderListItemDto = {
  id: number;
  number: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  deliveryMethod: DeliveryMethod;
  city: string;
  status: OrderStatus;
};

/** Кто сменил статус: администратор, покупатель (оформление) или неизвестно (сид, удалённый) */
export type AdminOrderHistoryAuthorDto = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
};

export type AdminOrderHistoryEntryDto = {
  id: number;
  /** null — создание заказа */
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  /** false — статус тот же: запись об отметке оплаты */
  statusChanged: boolean;
  at: string;
  author: AdminOrderHistoryAuthorDto | null;
  note: string | null;
};

export type AdminOrderDetailsDto = Omit<OrderDetailsDto, 'history' | 'canPayOnline'> & {
  id: number;
  city: string;
  /** Аккаунт покупателя; null — заказ гостя */
  userId: number | null;
  history: AdminOrderHistoryEntryDto[];
  /** Допустимые переходы из текущего статуса (OrderStatusMachine); пусто — конечный статус */
  nextStatuses: OrderStatus[];
  /** «Отметить оплаченным»: ожидает оплаты и не отменён */
  canMarkPaid: boolean;
};

/** Итог смены статуса — для тоста */
export type OrderStatusChangeResultDto = {
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  /** Возвращено на склад штук (при отмене) */
  restockedQuantity: number;
  /** Позиции, чей размер удалён из каталога: остаток вернуть некуда */
  skippedItems: number;
  /** Письмо покупателю ушло */
  emailSent: boolean;
};
