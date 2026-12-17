import 'server-only';

import type { Database } from 'better-sqlite3';

import { BaseRepository } from '@/server/core/base.repository';
import { toSqlDateTime } from '@/server/db/sql-values';
import type { BuiltQuery } from '@/server/db/sql-search';
import {
  buildAdminOrderQuery,
  type AdminOrderFilter,
} from '@/server/modules/orders/admin-order-query';
import {
  OrderItemMapper,
  OrderMapper,
  OrderStatusChangeMapper,
  type OrderInsertRow,
  type OrderItemInsertRow,
  type OrderStatusChangeInsertRow,
} from '@/server/modules/orders/order.mapper';
import type {
  NewOrder,
  NewOrderItem,
  NewOrderStatusChange,
  Order,
  OrderItemView,
  OrderItemViewRow,
  OrderListEntry,
  OrderRow,
  OrderStatusChange,
  OrderStatusChangeRow,
  OrderStatusChangeView,
  OrderStatusChangeViewRow,
} from '@/server/modules/orders/order.types';
import type { OrderStatus } from '@/shared/constants/orders';

/** Заказ с позициями и историей статусов — один агрегат, один репозиторий. */
export interface IOrderRepository {
  findById(id: number): Order | null;
  findByNumber(number: string): Order | null;
  /** Последний номер с префиксом «LR-2026-» — для порядкового номера в году */
  findLastNumber(prefix: string): string | null;
  /** Заказы пользователя, свежие первыми */
  listByUser(userId: number): OrderListEntry[];
  listItems(orderId: number): OrderItemView[];
  listStatusHistory(orderId: number): OrderStatusChange[];
  create(data: NewOrder): Order;
  addItems(orderId: number, items: readonly NewOrderItem[]): void;
  addStatusChange(data: NewOrderStatusChange): void;
  /** Ожидающий оплаты заказ → «Оплачен»; false — оплата уже была (или заказа нет) */
  markPaid(orderId: number, at: Date): boolean;
  /** Оплаченный заказ → «Возвращён» (отмена оплаченного заказа) */
  markRefunded(orderId: number, at: Date): boolean;
  /**
   * Смена статуса, только если он всё ещё from: false — статус уже сменили (второй
   * администратор), и запись не меняется.
   */
  updateStatus(orderId: number, from: OrderStatus, to: OrderStatus, at: Date): boolean;
  /** История с авторами — для админки */
  listStatusHistoryWithAuthors(orderId: number): OrderStatusChangeView[];
  /** Список админки (TECH.md §4.11.3) */
  findAdminPage(filter: AdminOrderFilter, limit: number, offset: number): Order[];
  countAdmin(filter: AdminOrderFilter): number;
  /** В скольких заказах есть товар — жёсткое удаление товара запрещено (TECH.md §4.11.1) */
  countByProduct(productId: number): number;
  countByStatus(status: OrderStatus): number;
}

function prepareStatements(db: Database) {
  return {
    findByNumber: db.prepare<[string], OrderRow>('SELECT * FROM orders WHERE number = ?'),
    // длина — на случай номера больше 999 999 в году: строки сравниваются посимвольно
    findLastNumber: db.prepare<[string], { number: string }>(
      `SELECT number FROM orders WHERE number LIKE ? || '%'
       ORDER BY length(number) DESC, number DESC LIMIT 1`,
    ),
    listByUser: db.prepare<[number], OrderRow & { items_count: number }>(
      `SELECT o.*, COALESCE((SELECT SUM(quantity) FROM order_items WHERE order_id = o.id), 0)
              AS items_count
       FROM orders o WHERE o.user_id = ? ORDER BY o.created_at DESC, o.id DESC`,
    ),
    listItems: db.prepare<[number], OrderItemViewRow>(
      `SELECT oi.*, p.slug AS product_slug, c.slug AS category_slug
       FROM order_items oi
       LEFT JOIN products p ON p.id = oi.product_id
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE oi.order_id = ? ORDER BY oi.id`,
    ),
    listStatusHistory: db.prepare<[number], OrderStatusChangeRow>(
      'SELECT * FROM order_status_history WHERE order_id = ? ORDER BY created_at, id',
    ),
    insert: db.prepare<[OrderInsertRow], OrderRow>(
      `INSERT INTO orders (
         number, user_id, status, payment_method, payment_status, delivery_method,
         customer_name, customer_phone, customer_email, city, postal_code, delivery_address,
         pickup_point, comment, subtotal, discount, delivery_cost, total, access_token_hash,
         created_at, updated_at
       ) VALUES (
         @number, @user_id, @status, @payment_method, @payment_status, @delivery_method,
         @customer_name, @customer_phone, @customer_email, @city, @postal_code, @delivery_address,
         @pickup_point, @comment, @subtotal, @discount, @delivery_cost, @total, @access_token_hash,
         @created_at, @created_at
       ) RETURNING *`,
    ),
    insertItem: db.prepare<[OrderItemInsertRow]>(
      `INSERT INTO order_items (
         order_id, product_id, variant_id, product_name, sku, size, image_path,
         unit_price, unit_old_price, quantity, line_total
       ) VALUES (
         @order_id, @product_id, @variant_id, @product_name, @sku, @size, @image_path,
         @unit_price, @unit_old_price, @quantity, @line_total
       )`,
    ),
    insertStatusChange: db.prepare<[OrderStatusChangeInsertRow]>(
      `INSERT INTO order_status_history (
         order_id, from_status, to_status, changed_by_user_id, note, created_at
       ) VALUES (@order_id, @from_status, @to_status, @changed_by_user_id, @note, @created_at)`,
    ),
    countByProduct: db.prepare<[number], { count: number }>(
      'SELECT COUNT(DISTINCT order_id) AS count FROM order_items WHERE product_id = ?',
    ),
    countByStatus: db.prepare<[string], { count: number }>(
      'SELECT COUNT(*) AS count FROM orders WHERE status = ?',
    ),
    markPaid: db.prepare<[string, number]>(
      `UPDATE orders SET payment_status = 'paid', updated_at = ?
       WHERE id = ? AND payment_status = 'pending'`,
    ),
    markRefunded: db.prepare<[string, number]>(
      `UPDATE orders SET payment_status = 'refunded', updated_at = ?
       WHERE id = ? AND payment_status = 'paid'`,
    ),
    updateStatus: db.prepare<[string, string, number, string]>(
      'UPDATE orders SET status = ?, updated_at = ? WHERE id = ? AND status = ?',
    ),
    listStatusHistoryWithAuthors: db.prepare<[number], OrderStatusChangeViewRow>(
      `SELECT h.*, u.first_name AS author_first_name, u.last_name AS author_last_name,
              u.email AS author_email, u.role AS author_role
       FROM order_status_history h
       LEFT JOIN users u ON u.id = h.changed_by_user_id
       WHERE h.order_id = ? ORDER BY h.created_at, h.id`,
    ),
  };
}

export class OrderRepository extends BaseRepository<OrderRow, Order> implements IOrderRepository {
  private readonly statements: ReturnType<typeof prepareStatements>;

  constructor(db: Database) {
    super(db, 'orders');
    this.statements = prepareStatements(db);
  }

  protected override toEntity(row: OrderRow): Order {
    return OrderMapper.toEntity(row);
  }

  findByNumber(number: string): Order | null {
    const row = this.statements.findByNumber.get(number);
    return row ? this.toEntity(row) : null;
  }

  findLastNumber(prefix: string): string | null {
    return this.statements.findLastNumber.get(prefix)?.number ?? null;
  }

  listByUser(userId: number): OrderListEntry[] {
    return this.statements.listByUser
      .all(userId)
      .map(({ items_count, ...row }) => ({ ...this.toEntity(row), itemsCount: items_count }));
  }

  listItems(orderId: number): OrderItemView[] {
    return this.statements.listItems.all(orderId).map((row) => OrderItemMapper.toView(row));
  }

  listStatusHistory(orderId: number): OrderStatusChange[] {
    return this.statements.listStatusHistory
      .all(orderId)
      .map((row) => OrderStatusChangeMapper.toEntity(row));
  }

  create(data: NewOrder): Order {
    return this.insertedEntity(this.statements.insert.get(OrderMapper.toInsertRow(data)));
  }

  addItems(orderId: number, items: readonly NewOrderItem[]): void {
    for (const item of items) {
      this.statements.insertItem.run(OrderItemMapper.toInsertRow(orderId, item));
    }
  }

  addStatusChange(data: NewOrderStatusChange): void {
    this.statements.insertStatusChange.run(OrderStatusChangeMapper.toInsertRow(data));
  }

  countByProduct(productId: number): number {
    return this.statements.countByProduct.get(productId)?.count ?? 0;
  }

  countByStatus(status: OrderStatus): number {
    return this.statements.countByStatus.get(status)?.count ?? 0;
  }

  markPaid(orderId: number, at: Date): boolean {
    return this.statements.markPaid.run(toSqlDateTime(at), orderId).changes === 1;
  }

  markRefunded(orderId: number, at: Date): boolean {
    return this.statements.markRefunded.run(toSqlDateTime(at), orderId).changes === 1;
  }

  updateStatus(orderId: number, from: OrderStatus, to: OrderStatus, at: Date): boolean {
    return this.statements.updateStatus.run(to, toSqlDateTime(at), orderId, from).changes === 1;
  }

  listStatusHistoryWithAuthors(orderId: number): OrderStatusChangeView[] {
    return this.statements.listStatusHistoryWithAuthors
      .all(orderId)
      .map((row) => OrderStatusChangeMapper.toView(row));
  }

  findAdminPage(filter: AdminOrderFilter, limit: number, offset: number): Order[] {
    return this.mapMany(this.all<OrderRow>(buildAdminOrderQuery(filter, { limit, offset })));
  }

  countAdmin(filter: AdminOrderFilter): number {
    return this.all<{ count: number }>(buildAdminOrderQuery(filter))[0]?.count ?? 0;
  }

  /** Запрос из buildAdminOrderQuery: условия — из кода, значения — параметры. */
  private all<T>(query: BuiltQuery): T[] {
    return this.db.prepare<unknown[], T>(query.sql).all(...query.params);
  }
}
