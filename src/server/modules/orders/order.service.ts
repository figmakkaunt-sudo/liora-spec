import 'server-only';

import { MINUTE_MS, type IClock } from '@/server/core/clock';
import { generateAccessToken, hashesEqual, sha256 } from '@/server/core/crypto';
import {
  ConflictError,
  NotFoundError,
  OutOfStockError,
  RateLimitedError,
  type OutOfStockItem,
} from '@/server/core/errors';
import type { ILogger } from '@/server/core/logger';
import type { IRateLimiter, RateRule } from '@/server/core/rate-limiter';
import type { IUnitOfWork } from '@/server/core/unit-of-work';
import type { CatalogLineReader, ResolvedLine } from '@/server/modules/cart/catalog-line.reader';
import type { IProductVariantRepository } from '@/server/modules/catalog/product-variant.repository';
import type { IProductRepository } from '@/server/modules/catalog/product.repository';
import type { IMailService } from '@/server/modules/mail/mail.service';
import type { IOrderNumberGenerator } from '@/server/modules/orders/order-number.generator';
import { OrderMapper } from '@/server/modules/orders/order.mapper';
import type { IOrderRepository } from '@/server/modules/orders/order.repository';
import type { NewOrderItem, Order } from '@/server/modules/orders/order.types';
import { deliveryStrategy } from '@/shared/checkout/delivery-strategies';
import { paymentStrategy } from '@/shared/checkout/payment-strategies';
import { sizeLabel } from '@/shared/constants/labels';
import type { OrderDetailsDto, OrderListItemDto, PlacedOrderDto } from '@/shared/dto/order.dto';
import { calculateOrderTotals } from '@/shared/pricing/calculate-order-totals';
import type { CheckoutData } from '@/shared/schemas/checkout';

/** Не больше 10 оформлений заказа в минуту с одного IP (TECH.md §9.10) */
export const ORDER_RULE: RateRule = { limit: 10, windowMs: MINUTE_MS };

/** Кто смотрит заказ: владелец (сессия) или гость с токеном из cookie last_order */
export type OrderViewer = { userId: number | null; accessToken: string | null };

/** Созданный заказ; токен уходит только в httpOnly-cookie, в БД — его хэш */
export type PlacedOrder = PlacedOrderDto & { accessToken: string };

export type OrderServiceDeps = {
  orders: IOrderRepository;
  lines: Pick<CatalogLineReader, 'resolve'>;
  products: Pick<IProductRepository, 'findById' | 'incrementPopularity'>;
  variants: Pick<IProductVariantRepository, 'decrementStock'>;
  numbers: IOrderNumberGenerator;
  mail: Pick<IMailService, 'sendOrderConfirmation'>;
  uow: IUnitOfWork;
  clock: IClock;
  limiter: IRateLimiter;
  logger: ILogger;
};

type AvailableLine = Extract<ResolvedLine, { status: 'available' }> & { quantity: number };

/** Оформление заказа, заказы покупателя и демо-оплата (TECH.md §4.7, §4.9). */
export class OrderService {
  constructor(private readonly deps: OrderServiceDeps) {}

  /**
   * Создание заказа (§4.7). Цены и остатки — только из БД. Заказ, позиции, списание остатков,
   * рост популярности и первая запись истории статусов — одна транзакция: любая ошибка
   * откатывает всё. Письмо — после коммита; его сбой заказ не отменяет, а пишется в лог.
   */
  async createOrder(
    input: CheckoutData,
    context: { userId: number | null; ip: string },
  ): Promise<PlacedOrder> {
    const decision = this.deps.limiter.consume(`order:${context.ip}`, ORDER_RULE);
    if (!decision.allowed) {
      throw new RateLimitedError(
        'Слишком много заказов подряд. Подождите минуту и попробуйте снова',
      );
    }

    const accessToken = generateAccessToken();
    const order = this.deps.uow.run(() => this.place(input, context.userId, sha256(accessToken)));
    await this.sendConfirmation(order);
    return {
      number: order.number,
      nextPath: paymentStrategy(order.paymentMethod).nextPath(order.number),
      accessToken,
    };
  }

  /** Заказ для страниц успеха и оплаты: только владельцу или гостю с токеном из cookie. */
  getForViewer(number: string, viewer: OrderViewer): OrderDetailsDto | null {
    const order = this.deps.orders.findByNumber(number);
    return order && this.canView(order, viewer) ? this.toDetails(order) : null;
  }

  /** «Мои заказы» (§4.9): свежие первыми. */
  listForUser(userId: number): OrderListItemDto[] {
    return this.deps.orders.listByUser(userId).map((entry) => OrderMapper.toListItemDto(entry));
  }

  /**
   * «Оплатить (демо)» (§4.7): payment_status = 'paid'. Повторное нажатие ничего не меняет —
   * заказ уже оплачен. Чужой заказ неотличим от несуществующего.
   */
  payDemo(number: string, viewer: OrderViewer): void {
    const order = this.deps.orders.findByNumber(number);
    if (!order || !this.canView(order, viewer)) throw new NotFoundError('Заказ не найден');
    if (!paymentStrategy(order.paymentMethod).payableOnline) {
      throw new ConflictError('Этот заказ оплачивается не онлайн');
    }
    if (order.paymentStatus === 'paid') return;
    if (order.status === 'cancelled' || order.paymentStatus !== 'pending') {
      throw new ConflictError('Этот заказ нельзя оплатить');
    }
    this.deps.orders.markPaid(order.id, this.deps.clock.now());
  }

  private place(input: CheckoutData, userId: number | null, accessTokenHash: string): Order {
    const lines = this.availableLines(input.items);
    const now = this.deps.clock.now();
    const totals = calculateOrderTotals(
      lines.map((line) => ({
        price: line.product.price,
        oldPrice: line.product.oldPrice,
        quantity: line.quantity,
      })),
      input.delivery.method,
    );
    const destination = deliveryStrategy(input.delivery.method).destination(
      input.delivery,
      input.city,
    );

    const order = this.deps.orders.create({
      number: this.deps.numbers.next(now),
      userId,
      status: 'new',
      paymentMethod: input.paymentMethod,
      paymentStatus: 'pending',
      deliveryMethod: input.delivery.method,
      customerName: input.customerName,
      customerPhone: input.phone,
      customerEmail: input.email,
      city: input.city,
      postalCode: destination.postalCode,
      deliveryAddress: destination.address,
      pickupPoint: destination.pickupPoint,
      comment: input.comment,
      ...totals,
      accessTokenHash,
      createdAt: now,
    });
    this.deps.orders.addItems(order.id, lines.map(toOrderItem));
    for (const line of lines) {
      // условие stock >= qty в UPDATE — защита от параллельного заказа того же варианта
      if (!this.deps.variants.decrementStock(line.variant.id, line.quantity)) {
        throw new OutOfStockError([{ name: lineName(line), available: line.variant.stock }]);
      }
      this.deps.products.incrementPopularity(line.product.id, line.quantity);
    }
    this.deps.orders.addStatusChange({
      orderId: order.id,
      fromStatus: null,
      toStatus: 'new',
      changedByUserId: userId,
      note: null,
      createdAt: now,
    });
    return order;
  }

  /** Позиции из БД; нехватка или снятый с продажи товар — ошибка с перечнем позиций. */
  private availableLines(items: CheckoutData['items']): AvailableLine[] {
    const resolved = this.deps.lines.resolve(items);
    const problems: OutOfStockItem[] = [];
    const lines: AvailableLine[] = [];
    items.forEach((item, index) => {
      const state = resolved[index];
      if (state?.status !== 'available') {
        const name = this.deps.products.findById(item.productId)?.name ?? 'Товар';
        problems.push({ name, available: 0 });
      } else if (state.variant.stock < item.quantity) {
        problems.push({ name: lineName(state), available: state.variant.stock });
      } else {
        lines.push({ ...state, quantity: item.quantity });
      }
    });
    if (problems.length > 0) throw new OutOfStockError(problems);
    return lines;
  }

  private async sendConfirmation(order: Order): Promise<void> {
    try {
      await this.deps.mail.sendOrderConfirmation(this.toDetails(order));
    } catch (error) {
      this.deps.logger.error(`Письмо о заказе ${order.number} не отправлено`, error);
    }
  }

  private canView(order: Order, viewer: OrderViewer): boolean {
    if (viewer.userId !== null && order.userId === viewer.userId) return true;
    return (
      viewer.accessToken !== null &&
      order.accessTokenHash !== null &&
      hashesEqual(sha256(viewer.accessToken), order.accessTokenHash)
    );
  }

  private toDetails(order: Order): OrderDetailsDto {
    return OrderMapper.toDetailsDto(
      order,
      this.deps.orders.listItems(order.id),
      this.deps.orders.listStatusHistory(order.id),
    );
  }
}

/** «Кольцо с сапфиром, размер 16.5» — для сообщения о нехватке. */
function lineName(line: Extract<ResolvedLine, { status: 'available' }>): string {
  const { product, variant, categorySlug } = line;
  return variant.size === null
    ? product.name
    : `${product.name}, размер ${sizeLabel(categorySlug, variant.size)}`;
}

/** Снимок позиции на момент заказа: название, артикул, размер, цена и фото не изменятся. */
function toOrderItem(line: AvailableLine): NewOrderItem {
  const { product, variant, image, quantity } = line;
  return {
    productId: product.id,
    variantId: variant.id,
    productName: product.name,
    sku: product.sku,
    size: variant.size,
    imagePath: image?.thumbPath ?? null,
    unitPrice: product.price,
    unitOldPrice:
      product.oldPrice !== null && product.oldPrice > product.price ? product.oldPrice : null,
    quantity,
    lineTotal: product.price * quantity,
  };
}
