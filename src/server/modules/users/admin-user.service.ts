import 'server-only';

import { ForbiddenError, NotFoundError } from '@/server/core/errors';
import type { IUnitOfWork } from '@/server/core/unit-of-work';
import type { User } from '@/server/modules/auth/auth.types';
import type { ISessionRepository } from '@/server/modules/auth/session.repository';
import type { IUserRepository } from '@/server/modules/auth/user.repository';
import type { IOrderRepository } from '@/server/modules/orders/order.repository';
import { AdminUserMapper } from '@/server/modules/users/admin-user.mapper';
import { ADMIN_PAGE_SIZE } from '@/shared/constants/admin';
import type { UserRole } from '@/shared/constants/user';
import type { AdminUserCardDto, AdminUserListItemDto } from '@/shared/dto/admin-users.dto';
import type { AdminUsersQuery } from '@/shared/schemas/admin-users-query';
import { pageWindow, type Paginated } from '@/shared/types/paginated';

export type AdminUserServiceDeps = {
  users: IUserRepository;
  sessions: Pick<ISessionRepository, 'deleteByUser'>;
  orders: Pick<IOrderRepository, 'listByUser'>;
  uow: IUnitOfWork;
};

/**
 * Пользователи в админке (TECH.md §4.11.4): список, карточка с заказами, блокировка и роль.
 * Над собой администратор этих действий не выполняет — иначе можно потерять доступ к админке.
 */
export class AdminUserService {
  constructor(private readonly deps: AdminUserServiceDeps) {}

  list(query: AdminUsersQuery): Paginated<AdminUserListItemDto> {
    const { users } = this.deps;
    const total = users.countAdmin(query);
    const window = pageWindow(query.page, total, ADMIN_PAGE_SIZE);
    return {
      items: users
        .findAdminPage(query, window.limit, window.offset)
        .map((entry) => AdminUserMapper.toListItemDto(entry)),
      total,
      page: window.page,
      totalPages: window.totalPages,
    };
  }

  /** Профиль и заказы пользователя (свежие первыми); null — нет такого. */
  getCard(id: number): AdminUserCardDto | null {
    const user = this.deps.users.findById(id);
    return user ? AdminUserMapper.toCardDto(user, this.deps.orders.listByUser(user.id)) : null;
  }

  /**
   * Блокировка удаляет все сессии пользователя (TECH.md §9.3) в той же транзакции — он выходит
   * со всех устройств, а войти снова не даст AuthService. Разблокировка возвращает статус,
   * который был бы без блокировки: подтверждён email — «Активен», нет — «не подтверждён».
   */
  setBlocked(id: number, blocked: boolean, actorId: number): void {
    const user = this.requireUser(id);
    if (user.id === actorId) throw new ForbiddenError('Нельзя заблокировать самого себя');
    if (blocked) {
      if (user.status === 'blocked') return;
      this.deps.uow.run(() => {
        this.deps.users.setStatus(user.id, 'blocked');
        this.deps.sessions.deleteByUser(user.id);
      });
      return;
    }
    if (user.status !== 'blocked') return;
    this.deps.users.setStatus(user.id, user.emailVerifiedAt ? 'active' : 'pending');
  }

  /** customer ↔ admin; новая роль действует с первого же запроса (сессия читает пользователя из БД). */
  setRole(id: number, role: UserRole, actorId: number): void {
    const user = this.requireUser(id);
    if (user.id === actorId) {
      throw new ForbiddenError('Нельзя изменить собственную роль');
    }
    if (user.role !== role) this.deps.users.setRole(user.id, role);
  }

  private requireUser(id: number): User {
    const user = this.deps.users.findById(id);
    if (!user) throw new NotFoundError('Пользователь не найден');
    return user;
  }
}
