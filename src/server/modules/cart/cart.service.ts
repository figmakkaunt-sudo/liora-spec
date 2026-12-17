import 'server-only';

import { CartMapper } from '@/server/modules/cart/cart.mapper';
import type { CatalogLineReader } from '@/server/modules/cart/catalog-line.reader';
import type { CartLineStateDto } from '@/shared/dto/cart.dto';
import type { CartLineRef } from '@/shared/schemas/cart';

/** Корзина хранится на клиенте; сервер только сверяет её с каталогом. */
export class CartService {
  constructor(private readonly lines: CatalogLineReader) {}

  /**
   * Актуализация корзины (TECH.md §4.5): свежие цена, остаток и фото каждой позиции.
   * Позиция недоступна, если товар снят с продажи (или его категория), удалён,
   * либо вариант не принадлежит товару.
   */
  refresh(lines: readonly CartLineRef[]): CartLineStateDto[] {
    const resolved = this.lines.resolve(lines);
    return lines.map((line, index): CartLineStateDto => {
      const state = resolved[index];
      if (state?.status !== 'available') {
        return { variantId: line.variantId, status: 'unavailable' };
      }
      return {
        variantId: line.variantId,
        status: 'available',
        data: CartMapper.toItemData(state.product, state.variant, state.image, state.categorySlug),
      };
    });
  }
}
