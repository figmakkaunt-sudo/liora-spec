'use client';

import { Search } from 'lucide-react';
import Form from 'next/form';

import { ICON_PROPS } from '@/components/common/icon-button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import type { LazyPanelProps } from '@/hooks/use-lazy-panel';
import { SEARCH_PATH } from '@/shared/constants/navigation';

/** Выпадающая сверху панель поиска — отдельный чанк; отправка ведёт на /search?q=… */
export function SearchPanelContent({ open, onOpenChange, onCloseAutoFocus }: LazyPanelProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="top" onCloseAutoFocus={onCloseAutoFocus} className="gap-0">
        <SheetHeader className="sr-only">
          <SheetTitle>Поиск по каталогу</SheetTitle>
          <SheetDescription>Введите название, артикул или вставку</SheetDescription>
        </SheetHeader>
        <div className="container-shop py-10 pr-14 lg:py-12">
          <Form
            action={SEARCH_PATH}
            onSubmit={() => {
              onOpenChange(false);
            }}
            className="flex items-center gap-3 border-b border-border transition-colors focus-within:border-link"
          >
            <Search {...ICON_PROPS} className="shrink-0 text-text-muted" />
            <input
              type="search"
              name="q"
              required
              maxLength={100}
              aria-label="Поисковый запрос"
              placeholder="Название или артикул"
              className="h-12 min-w-0 flex-1 bg-transparent text-body-lg placeholder:text-text-muted focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 py-2 text-menu uppercase transition-colors hover:text-link"
            >
              Найти
            </button>
          </Form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
