'use client';

import { ChevronDownIcon } from 'lucide-react';

import { SELECT_TRIGGER_CLASSES } from '@/components/ui/select-classes';
import { useLazyComponent } from '@/hooks/use-lazy-component';
import { cn } from '@/lib/utils';
import { SORT_LABELS } from '@/shared/constants/labels';
import type { CatalogQuery } from '@/shared/utils/catalog-query';

export type SortSelectProps = {
  query: CatalogQuery;
  basePath: string;
  extra?: Readonly<Record<string, string>>;
};

export const SORT_TRIGGER_CLASSES =
  'h-auto gap-1.5 border-0 bg-transparent px-0 py-1 text-body shadow-none focus-visible:ring-2';

const loadDropdown = () =>
  import('@/components/shop/catalog/sort-select-dropdown').then(
    (module) => module.SortSelectDropdown,
  );

/**
 * «Сортировка: По умолчанию ⌄» над сеткой (desktop). До первого нажатия — кнопка с разметкой
 * SelectTrigger: Radix Select с floating-ui (~25 КБ gzip) грузится, только когда список
 * открывают (наведение и фокус начинают загрузку заранее), и сразу открытым встаёт на её место.
 */
export function SortSelect(props: SortSelectProps) {
  const { Component: Dropdown, preload, activate } = useLazyComponent(loadDropdown);

  if (Dropdown) return <Dropdown {...props} />;
  return (
    <button
      type="button"
      data-slot="select-trigger"
      data-size="default"
      aria-label="Сортировка"
      aria-haspopup="listbox"
      aria-expanded={false}
      onPointerEnter={preload}
      onFocus={preload}
      onClick={activate}
      onKeyDown={(event) => {
        // как у Select: стрелки тоже открывают список
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          activate();
        }
      }}
      className={cn(SELECT_TRIGGER_CLASSES, SORT_TRIGGER_CLASSES)}
    >
      <span className="text-text-muted">Сортировка:</span>
      <span data-slot="select-value">{SORT_LABELS[props.query.sort]}</span>
      <ChevronDownIcon
        aria-hidden="true"
        className="pointer-events-none size-4 text-muted-foreground"
      />
    </button>
  );
}
