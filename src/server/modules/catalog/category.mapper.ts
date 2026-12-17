import 'server-only';

import { fromSqlBool, fromSqlDateTime, toSqlBool } from '@/server/db/sql-values';
import type { Category, CategoryRow, NewCategory } from '@/server/modules/catalog/catalog.types';
import type { CategoryDto } from '@/shared/dto/catalog.dto';

export type CategoryInsertRow = Omit<CategoryRow, 'id' | 'created_at' | 'updated_at'>;

export const CategoryMapper = {
  toEntity(row: CategoryRow): Category {
    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      description: row.description,
      imagePath: row.image_path,
      hasSizes: fromSqlBool(row.has_sizes),
      sortOrder: row.sort_order,
      isActive: fromSqlBool(row.is_active),
      createdAt: fromSqlDateTime(row.created_at),
      updatedAt: fromSqlDateTime(row.updated_at),
    };
  },

  toInsertRow(data: NewCategory): CategoryInsertRow {
    return {
      slug: data.slug,
      name: data.name,
      description: data.description,
      image_path: data.imagePath,
      has_sizes: toSqlBool(data.hasSizes),
      sort_order: data.sortOrder,
      is_active: toSqlBool(data.isActive),
    };
  },

  toDto(category: Category): CategoryDto {
    return {
      id: category.id,
      slug: category.slug,
      name: category.name,
      description: category.description,
      imageUrl: category.imagePath,
      hasSizes: category.hasSizes,
    };
  },
} as const;
