import 'server-only';

import { NotFoundError } from '@/server/core/errors';
import type { IUnitOfWork } from '@/server/core/unit-of-work';
import type { IProductRepository } from '@/server/modules/catalog/product.repository';
import type { IFavoriteRepository } from '@/server/modules/favorites/favorite.repository';

/** Избранное авторизованных (TECH.md §4.6): хранится в БД, при входе объединяется с гостевым. */
export class FavoriteService {
  constructor(
    private readonly favorites: IFavoriteRepository,
    private readonly products: Pick<IProductRepository, 'findActiveByIds'>,
    private readonly uow: IUnitOfWork,
  ) {}

  listIds(userId: number): number[] {
    return this.favorites.listActiveProductIds(userId);
  }

  /** «Сердце» в карточке: добавить можно только товар, который есть на витрине. */
  setFavorite(userId: number, productId: number, active: boolean): void {
    if (!active) {
      this.favorites.remove(userId, productId);
      return;
    }
    if (this.products.findActiveByIds([productId]).length === 0) {
      throw new NotFoundError('Товар больше не продаётся');
    }
    this.favorites.add(userId, productId);
  }

  /**
   * Вход: избранное гостя добавляется к серверному (объединение, без дублей). Гостевой список
   * идёт свежими первыми — вставляем с конца, чтобы и на сервере свежие оказались первыми.
   * Возвращает итоговый список.
   */
  mergeGuest(userId: number, guestIds: readonly number[]): number[] {
    const available = new Set(
      this.products.findActiveByIds([...new Set(guestIds)]).map((product) => product.id),
    );
    const toAdd = [...new Set(guestIds)].filter((id) => available.has(id)).reverse();
    this.uow.run(() => {
      for (const id of toAdd) this.favorites.add(userId, id);
    });
    return this.listIds(userId);
  }
}
