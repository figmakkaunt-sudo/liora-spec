'use client';

import { ChevronDown } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';

import type { FilterSheetProps } from '@/components/shop/catalog/filter-sheet-panel';
import { useLazyPanel } from '@/hooks/use-lazy-panel';

const loadPanel = () => import('@/components/shop/catalog/filter-sheet-panel');
const FilterSheetPanel = dynamic(() => loadPanel().then((module) => module.FilterSheetPanel), {
  ssr: false,
});

/** Кнопка «Фильтр ⌄» (mobile, TECH.md §4.3.2); панель с фильтрами грузится при первом открытии. */
export function FilterSheet(props: FilterSheetProps) {
  const [open, setOpen] = useState(false);
  const panel = useLazyPanel(open, loadPanel);

  return (
    <>
      <button
        type="button"
        {...panel.triggerProps}
        onClick={() => {
          setOpen(true);
        }}
        className="flex items-center justify-between gap-2 py-3 text-body"
      >
        Фильтр
        <ChevronDown size={18} strokeWidth={1.25} aria-hidden="true" />
      </button>
      {panel.mounted && (
        <FilterSheetPanel
          {...props}
          open={open}
          onOpenChange={setOpen}
          onCloseAutoFocus={panel.restoreFocus}
        />
      )}
    </>
  );
}
