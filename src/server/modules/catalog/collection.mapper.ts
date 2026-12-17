import 'server-only';

import { fromSqlBool, fromSqlDateTime, toSqlBool } from '@/server/db/sql-values';
import type {
  Collection,
  CollectionRow,
  NewCollection,
} from '@/server/modules/catalog/catalog.types';
import type { CollectionDto } from '@/shared/dto/catalog.dto';

export type CollectionInsertRow = Omit<CollectionRow, 'id' | 'created_at' | 'updated_at'>;

export const CollectionMapper = {
  toEntity(row: CollectionRow): Collection {
    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      description: row.description,
      sortOrder: row.sort_order,
      isActive: fromSqlBool(row.is_active),
      createdAt: fromSqlDateTime(row.created_at),
      updatedAt: fromSqlDateTime(row.updated_at),
    };
  },

  toInsertRow(data: NewCollection): CollectionInsertRow {
    return {
      slug: data.slug,
      name: data.name,
      description: data.description,
      sort_order: data.sortOrder,
      is_active: toSqlBool(data.isActive),
    };
  },

  toDto(collection: Collection): CollectionDto {
    return {
      id: collection.id,
      slug: collection.slug,
      name: collection.name,
      description: collection.description,
    };
  },
} as const;
