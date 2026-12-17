import 'server-only';

import type { Collection, Metal } from '@/server/modules/catalog/catalog.types';
import type { CatalogFilter, CatalogScope } from '@/server/modules/catalog/product-query.builder';
import { rublesToKopecks } from '@/shared/pricing/money';
import type { CatalogQuery } from '@/shared/utils/catalog-query';

type FilterReferences = {
  collections: readonly Collection[];
  metals: readonly Metal[];
  /** У категории есть размеры — иначе фильтр по размеру не применяется */
  sizesAllowed: boolean;
};

/**
 * Единственное место перевода параметров URL в фильтр БД (TECH.md §4.3.4):
 * slug → id, код металла → id, рубли → копейки. Неизвестные значения отбрасываются.
 */
export const CatalogQueryMapper = {
  toFilter(query: CatalogQuery, scope: CatalogScope, refs: FilterReferences): CatalogFilter {
    const collectionIds = query.collection.flatMap((slug) => {
      const collection = refs.collections.find((item) => item.slug === slug);
      return collection ? [collection.id] : [];
    });
    const metalIds = query.metal.flatMap((code) => {
      const metal = refs.metals.find((item) => item.code === code);
      return metal ? [metal.id] : [];
    });
    return {
      ...scope,
      collectionIds,
      metalIds,
      sizes: refs.sizesAllowed ? query.size : [],
      ...(query.priceMin !== undefined && { priceMin: rublesToKopecks(query.priceMin) }),
      ...(query.priceMax !== undefined && { priceMax: rublesToKopecks(query.priceMax) }),
    };
  },

  /** Границы слайдера цены в целых рублях — с запасом, чтобы крайние товары попадали в диапазон. */
  toPriceRangeRub(
    minKopecks: number | null,
    maxKopecks: number | null,
  ): { min: number; max: number } | null {
    if (minKopecks === null || maxKopecks === null) return null;
    return { min: Math.floor(minKopecks / 100), max: Math.ceil(maxKopecks / 100) };
  },
} as const;
