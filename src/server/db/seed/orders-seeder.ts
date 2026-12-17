import 'server-only';

import type { Repositories } from '@/server/container';
import { DAY_MS, HOUR_MS } from '@/server/core/clock';
import type { IUnitOfWork } from '@/server/core/unit-of-work';
import { DEMO_CUSTOMER } from '@/server/db/seed/users-seeder';
import type { User } from '@/server/modules/auth/auth.types';
import { OrderNumberGenerator } from '@/server/modules/orders/order-number.generator';
import type { NewOrderItem } from '@/server/modules/orders/order.types';
import { deliveryStrategy, type DeliveryDetails } from '@/shared/checkout/delivery-strategies';
import type { OrderStatus, PaymentMethod, PaymentStatus } from '@/shared/constants/orders';
import { calculateOrderTotals } from '@/shared/pricing/calculate-order-totals';

export type OrdersSeedReport = { created: string[]; existing: number; skipped: string[] };

type DemoOrder = {
  daysAgo: number;
  items: { sku: string; size: number | null; quantity: number }[];
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  delivery: DeliveryDetails;
  comment: string | null;
  /** Путь по статусам после «new»: [статус, часов от создания] */
  path: [OrderStatus, number][];
};

/**
 * Два заказа демо-покупателя в разных статусах (TECH.md §6.4): доставленный (курьер, оплата
 * при получении) и отправленный (СДЭК, онлайн-оплата, со скидкой и платной доставкой).
 * Это прошлые заказы: остатки и популярность каталога сид не меняет.
 */
const DEMO_ORDERS: readonly DemoOrder[] = [
  {
    daysAgo: 40,
    items: [
      { sku: 'LR-R1001', size: 16.5, quantity: 1 },
      { sku: 'LR-E2003', size: null, quantity: 1 },
    ],
    paymentMethod: 'cash_on_delivery',
    paymentStatus: 'paid',
    delivery: {
      method: 'courier',
      address: 'ул. Остоженка, 25, кв. 14',
      pickupPointId: null,
      postalCode: '119034',
    },
    comment: 'Позвоните, пожалуйста, за час до доставки',
    path: [
      ['confirmed', 2],
      ['assembling', 20],
      ['shipped', 44],
      ['delivered', 96],
    ],
  },
  {
    daysAgo: 3,
    items: [{ sku: 'LR-R1005', size: 17, quantity: 1 }],
    paymentMethod: 'card_online',
    paymentStatus: 'paid',
    delivery: { method: 'cdek_pickup', address: null, pickupPointId: 'msk-02', postalCode: null },
    comment: null,
    path: [
      ['confirmed', 1],
      ['assembling', 18],
      ['shipped', 40],
    ],
  },
];

type OrdersSeederDeps = {
  repositories: Repositories;
  uow: IUnitOfWork;
  now: () => Date;
};

/** Демо-заказы — после сидов каталога и пользователей; идемпотентен: есть заказы — пропуск. */
export class OrdersSeeder {
  constructor(private readonly deps: OrdersSeederDeps) {}

  run(): OrdersSeedReport {
    const report: OrdersSeedReport = { created: [], existing: 0, skipped: [] };
    const { users, orders } = this.deps.repositories;
    const customer = users.findByEmail(DEMO_CUSTOMER.email);
    if (!customer) {
      report.skipped.push(`нет пользователя ${DEMO_CUSTOMER.email}`);
      return report;
    }
    const existing = orders.listByUser(customer.id).length;
    if (existing > 0) {
      report.existing = existing;
      return report;
    }

    this.deps.uow.run(() => {
      for (const demo of DEMO_ORDERS) report.created.push(this.createOrder(customer, demo));
    });
    return report;
  }

  private createOrder(customer: User, demo: DemoOrder): string {
    const { orders } = this.deps.repositories;
    const items = demo.items.map((item) => this.snapshot(item));
    const createdAt = demoDate(this.deps.now(), demo.daysAgo);
    const city = 'Москва';
    const destination = deliveryStrategy(demo.delivery.method).destination(demo.delivery, city);
    const order = orders.create({
      number: new OrderNumberGenerator(orders).next(createdAt),
      userId: customer.id,
      status: demo.path.at(-1)?.[0] ?? 'new',
      paymentMethod: demo.paymentMethod,
      paymentStatus: demo.paymentStatus,
      deliveryMethod: demo.delivery.method,
      customerName: `${customer.firstName} ${customer.lastName ?? ''}`.trim(),
      customerPhone: customer.phone ?? DEMO_CUSTOMER.phone,
      customerEmail: customer.email,
      city,
      postalCode: destination.postalCode,
      deliveryAddress: destination.address,
      pickupPoint: destination.pickupPoint,
      comment: demo.comment,
      ...calculateOrderTotals(
        items.map((item) => ({
          price: item.unitPrice,
          oldPrice: item.unitOldPrice,
          quantity: item.quantity,
        })),
        demo.delivery.method,
      ),
      accessTokenHash: null,
      createdAt,
    });
    orders.addItems(order.id, items);

    let from: OrderStatus | null = null;
    for (const [to, hours] of [['new', 0] as [OrderStatus, number], ...demo.path]) {
      orders.addStatusChange({
        orderId: order.id,
        fromStatus: from,
        toStatus: to,
        // первую запись делает покупатель, остальные — магазин
        changedByUserId: from === null ? customer.id : null,
        note: null,
        createdAt: new Date(createdAt.getTime() + hours * HOUR_MS),
      });
      from = to;
    }
    return order.number;
  }

  /** Снимок товара каталога сида с текущей ценой. */
  private snapshot(item: DemoOrder['items'][number]): NewOrderItem {
    const { products, productVariants, productImages } = this.deps.repositories;
    const product = products.findBySku(item.sku);
    const variant = product
      ? productVariants.listByProduct(product.id).find((candidate) => candidate.size === item.size)
      : undefined;
    if (!product || !variant) {
      throw new Error(`Сид заказов: нет товара ${item.sku} размера ${String(item.size)}`);
    }
    const image = productImages.listByProduct(product.id)[0] ?? null;
    return {
      productId: product.id,
      variantId: variant.id,
      productName: product.name,
      sku: product.sku,
      size: variant.size,
      imagePath: image?.thumbPath ?? null,
      unitPrice: product.price,
      unitOldPrice: product.oldPrice,
      quantity: item.quantity,
      lineTotal: product.price * item.quantity,
    };
  }
}

/** daysAgo дней назад в 11:20 по Москве (08:20 UTC). */
function demoDate(now: Date, daysAgo: number): Date {
  const day = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return new Date(day - daysAgo * DAY_MS + 8 * HOUR_MS + 20 * 60_000);
}
