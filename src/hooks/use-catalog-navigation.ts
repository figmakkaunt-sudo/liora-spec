'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

import { buildCatalogHref } from '@/lib/catalog-href';
import type { CatalogQuery } from '@/shared/utils/catalog-query';

/**
 * Переход к выдаче с новыми фильтрами: всё состояние каталога — в URL (TECH.md §4.3.4).
 * Любое изменение фильтров возвращает на первую страницу.
 */
export function useCatalogNavigation(
  basePath: string,
  query: CatalogQuery,
  extra?: Readonly<Record<string, string>>,
) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const apply = (next: CatalogQuery) => {
    startTransition(() => {
      router.push(buildCatalogHref(basePath, next, extra), { scroll: false });
    });
  };

  const update = (patch: Partial<CatalogQuery>) => {
    apply({ ...query, page: 1, ...patch });
  };

  return { apply, update, isPending };
}

/** Добавить значение в список или убрать, если оно уже выбрано. */
export function toggleValue<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}
