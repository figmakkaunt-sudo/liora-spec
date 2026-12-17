import { z } from 'zod';

import { PRODUCT_ACTIVITY_FILTERS, type ProductActivityFilter } from '@/shared/constants/admin';
import { enumValue, pageNumber, positiveInt, searchText } from '@/shared/schemas/query-params';

/** Параметры списка товаров админки в URL: ?q=…&category=…&collection=…&active=…&page=… */
export type AdminProductsQuery = {
  /** Поиск по названию и артикулу */
  q: string;
  categoryId: number | null;
  collectionId: number | null;
  activity: ProductActivityFilter;
  page: number;
};

/**
 * Невалидные значения не роняют страницу — заменяются умолчаниями (как в каталоге, TECH.md §4.3.4).
 * Одно преобразование всей записи: в Zod 4 поле с отсутствующим ключом не проходит transform.
 */
export const adminProductsQuerySchema = z
  .record(z.string(), z.unknown())
  .transform((params): AdminProductsQuery => ({
    q: searchText(params.q),
    categoryId: positiveInt(params.category),
    collectionId: positiveInt(params.collection),
    activity: enumValue(params.active, PRODUCT_ACTIVITY_FILTERS) ?? 'all',
    page: pageNumber(params.page),
  }));
