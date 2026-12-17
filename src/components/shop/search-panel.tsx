'use client';

import { Search } from 'lucide-react';
import dynamic from 'next/dynamic';

import { ICON_BUTTON_CLASSES, ICON_PROPS } from '@/components/common/icon-button';
import { useLazyPanel } from '@/hooks/use-lazy-panel';
import { usePanel } from '@/stores/ui.store';

const loadPanel = () => import('@/components/shop/search-panel-content');
const SearchPanelContent = dynamic(() => loadPanel().then((module) => module.SearchPanelContent), {
  ssr: false,
});

/** Иконка поиска в шапке; панель поиска грузится при первом открытии. */
export function SearchPanel() {
  const [open, setOpen] = usePanel('search');
  const panel = useLazyPanel(open, loadPanel);

  return (
    <>
      <button
        type="button"
        {...panel.triggerProps}
        aria-label="Поиск"
        onClick={() => {
          setOpen(true);
        }}
        className={ICON_BUTTON_CLASSES}
      >
        <Search {...ICON_PROPS} />
      </button>
      {panel.mounted && (
        <SearchPanelContent
          open={open}
          onOpenChange={setOpen}
          onCloseAutoFocus={panel.restoreFocus}
        />
      )}
    </>
  );
}
