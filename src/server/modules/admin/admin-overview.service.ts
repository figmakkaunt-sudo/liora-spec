import 'server-only';

import type { IUserRepository } from '@/server/modules/auth/user.repository';
import type { IProductRepository } from '@/server/modules/catalog/product.repository';
import type { IOrderRepository } from '@/server/modules/orders/order.repository';
import type { AdminOverviewDto } from '@/shared/dto/admin.dto';

/** Плитки главной админки (TECH.md §4.11): количество записей, без графиков. */
export class AdminOverviewService {
  constructor(
    private readonly products: Pick<IProductRepository, 'countAdmin'>,
    private readonly orders: Pick<IOrderRepository, 'countByStatus'>,
    private readonly users: Pick<IUserRepository, 'countByRole'>,
  ) {}

  overview(): AdminOverviewDto {
    const all = { q: '', categoryId: null, collectionId: null } as const;
    return {
      newOrders: this.orders.countByStatus('new'),
      products: this.products.countAdmin({ ...all, activity: 'all' }),
      activeProducts: this.products.countAdmin({ ...all, activity: 'active' }),
      customers: this.users.countByRole('customer'),
    };
  }
}
