import 'server-only';

import type { IClock } from '@/server/core/clock';
import { ConflictError, NotFoundError } from '@/server/core/errors';
import type { ILogger } from '@/server/core/logger';
import type { IUnitOfWork } from '@/server/core/unit-of-work';
import type { IProductVariantRepository } from '@/server/modules/catalog/product-variant.repository';
import type { IMailService } from '@/server/modules/mail/mail.service';
import { AdminOrderMapper } from '@/server/modules/orders/admin-order.mapper';
import type { OrderStatusMachine } from '@/server/modules/orders/order-status.machine';
import { OrderMapper } from '@/server/modules/orders/order.mapper';
import type { IOrderRepository } from '@/server/modules/orders/order.repository';
import type { Order } from '@/server/modules/orders/order.types';
import { ADMIN_PAGE_SIZE } from '@/shared/constants/admin';
import { PAYMENT_MARKED_NOTE, type OrderStatus } from '@/shared/constants/orders';
import type {
  AdminOrderDetailsDto,
  AdminOrderListItemDto,
  OrderStatusChangeResultDto,
} from '@/shared/dto/admin-orders.dto';
import type { AdminOrdersQuery } from '@/shared/schemas/admin-orders-query';
import { pageWindow, type Paginated } from '@/shared/types/paginated';

export type AdminOrderServiceDeps = {
  orders: IOrderRepository;
  variants: Pick<IProductVariantRepository, 'incrementStock'>;
  machine: OrderStatusMachine;
  mail: Pick<IMailService, 'sendOrderStatusChanged'>;
  uow: IUnitOfWork;
  clock: IClock;
  logger: ILogger;
};

type StatusChange = { orderId: number; to: OrderStatus; note: string | null; actorId: number };

/** Заказы в админке (TECH.md §4.11.3): список, детали, смена статуса, отметка оплаты. */
export class AdminOrderService {
  constructor(private readonly deps: AdminOrderServiceDeps) {}

  list(query: AdminOrdersQuery): Paginated<AdminOrderListItemDto> {
    const { orders } = this.deps;
    const total = orders.countAdmin(query);
    const window = pageWindow(query.page, total, ADMIN_PAGE_SIZE);
    return {
      items: orders
        .findAdminPage(query, window.limit, window.offset)
        .map((order) => AdminOrderMapper.toListItemDto(order)),
      total,
      page: window.page,
      totalPages: window.totalPages,
    };
  }

  getDetails(id: number): AdminOrderDetailsDto | null {
    const { orders, machine } = this.deps;
    const order = orders.findById(id);
    if (!order) return null;
    return AdminOrderMapper.toDetailsDto(
      order,
      orders.listItems(order.id),
      orders.listStatusHistoryWithAuthors(order.id),
      machine.nextStatuses(order.status),
    );
  }

  /**
   * Смена статуса по конечному автомату. Статус, запись истории (автор — администратор),
   * а при отмене — возврат остатков и «Возвращён» у оплаченного заказа — одна транзакция.
   * Позиции, чей размер удалён из каталога (variant_id = NULL), пропускаются. Письмо
   * покупателю — после коммита; его сбой статус не откатывает, а пишется в лог.
   */
  async changeStatus(change: StatusChange): Promise<OrderStatusChangeResultDto> {
    const order = this.requireOrder(change.orderId);
    this.deps.machine.assertTransition(order.status, change.to);
    const restock = this.deps.uow.run(() => this.applyStatus(order, change));
    const updated = this.requireOrder(order.id);
    return {
      status: updated.status,
      paymentStatus: updated.paymentStatus,
      ...restock,
      emailSent: await this.notifyCustomer(updated),
    };
  }

  /**
   * «Оплачен» (TECH.md §4.11.3) — любой способ оплаты, например наличные при получении.
   * Отметка и запись в истории (автор, время, «Оплата отмечена»; статус заказа тот же) —
   * одна транзакция. Отменённый заказ отметить нельзя; повторная отметка ничего не меняет.
   */
  markPaid(orderId: number, actorId: number): void {
    const order = this.requireOrder(orderId);
    if (order.status === 'cancelled') {
      throw new ConflictError('Отменённый заказ нельзя отметить оплаченным');
    }
    if (order.paymentStatus === 'paid') return;
    if (order.paymentStatus === 'refunded') {
      throw new ConflictError('Оплата по заказу уже возвращена');
    }
    const { orders, clock, uow } = this.deps;
    const now = clock.now();
    uow.run(() => {
      // условие payment_status = 'pending' в UPDATE: повторная отметка не пишет историю дважды
      if (!orders.markPaid(order.id, now)) return;
      orders.addStatusChange({
        orderId: order.id,
        fromStatus: order.status,
        toStatus: order.status,
        changedByUserId: actorId,
        note: PAYMENT_MARKED_NOTE,
        createdAt: now,
      });
    });
  }

  private applyStatus(
    order: Order,
    change: StatusChange,
  ): Pick<OrderStatusChangeResultDto, 'restockedQuantity' | 'skippedItems'> {
    const { orders, variants, clock } = this.deps;
    const now = clock.now();
    // условие status = from в UPDATE: два администратора не переведут заказ дважды
    if (!orders.updateStatus(order.id, order.status, change.to, now)) {
      throw new ConflictError('Статус заказа уже изменили — обновите страницу');
    }
    let restockedQuantity = 0;
    let skippedItems = 0;
    if (change.to === 'cancelled') {
      for (const item of orders.listItems(order.id)) {
        if (item.variantId !== null && variants.incrementStock(item.variantId, item.quantity)) {
          restockedQuantity += item.quantity;
        } else {
          skippedItems += 1;
        }
      }
      if (order.paymentStatus === 'paid') orders.markRefunded(order.id, now);
    }
    orders.addStatusChange({
      orderId: order.id,
      fromStatus: order.status,
      toStatus: change.to,
      changedByUserId: change.actorId,
      note: change.note,
      createdAt: now,
    });
    return { restockedQuantity, skippedItems };
  }

  private async notifyCustomer(order: Order): Promise<boolean> {
    const { orders, mail, logger } = this.deps;
    try {
      await mail.sendOrderStatusChanged(
        OrderMapper.toDetailsDto(order, orders.listItems(order.id), []),
      );
      return true;
    } catch (error) {
      logger.error(`Письмо о статусе заказа ${order.number} не отправлено`, error);
      return false;
    }
  }

  private requireOrder(id: number): Order {
    const order = this.deps.orders.findById(id);
    if (!order) throw new NotFoundError('Заказ не найден');
    return order;
  }
}
