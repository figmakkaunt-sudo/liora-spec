import 'server-only';

import { toEnumValue } from '@/server/db/sql-values';
import type { Metal, MetalRow, NewMetal } from '@/server/modules/catalog/catalog.types';
import { METAL_CODES } from '@/shared/constants/catalog';
import type { MetalDto } from '@/shared/dto/catalog.dto';

export const MetalMapper = {
  toEntity(row: MetalRow): Metal {
    return {
      id: row.id,
      code: toEnumValue(row.code, METAL_CODES, 'metals.code'),
      name: row.name,
      sortOrder: row.sort_order,
    };
  },

  toInsertRow(data: NewMetal): Omit<MetalRow, 'id'> {
    return { code: data.code, name: data.name, sort_order: data.sortOrder };
  },

  toDto(metal: Metal): MetalDto {
    return { id: metal.id, code: metal.code, name: metal.name };
  },
} as const;
