'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SORT_TRIGGER_CLASSES, type SortSelectProps } from '@/components/shop/catalog/sort-select';
import { useCatalogNavigation } from '@/hooks/use-catalog-navigation';
import { CATALOG_SORTS } from '@/shared/constants/catalog';
import { SORT_LABELS } from '@/shared/constants/labels';

/** Список сортировок (Radix Select) — отдельный чанк; монтируется по первому нажатию уже открытым. */
export function SortSelectDropdown({ query, basePath, extra }: SortSelectProps) {
  const { update } = useCatalogNavigation(basePath, query, extra);

  return (
    <Select
      defaultOpen
      value={query.sort}
      onValueChange={(value) => {
        const sort = CATALOG_SORTS.find((item) => item === value);
        if (sort) update({ sort });
      }}
    >
      <SelectTrigger aria-label="Сортировка" className={SORT_TRIGGER_CLASSES}>
        <span className="text-text-muted">Сортировка:</span>
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end" position="popper" className="shadow-dropdown">
        {CATALOG_SORTS.map((sort) => (
          <SelectItem key={sort} value={sort}>
            {SORT_LABELS[sort]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
