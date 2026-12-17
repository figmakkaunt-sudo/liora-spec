'use client';

import { Menu } from 'lucide-react';
import dynamic from 'next/dynamic';

import { ICON_BUTTON_CLASSES, ICON_PROPS } from '@/components/common/icon-button';
import { useLazyPanel } from '@/hooks/use-lazy-panel';
import { usePanel } from '@/stores/ui.store';

const loadPanel = () => import('@/components/shop/mobile-menu-content');
const MobileMenuContent = dynamic(() => loadPanel().then((module) => module.MobileMenuContent), {
  ssr: false,
});

/** Бургер mobile; само меню грузится при первом открытии. */
export function MobileMenu({ signedIn }: { signedIn: boolean }) {
  const [open, setOpen] = usePanel('menu');
  const panel = useLazyPanel(open, loadPanel);

  return (
    <>
      <button
        type="button"
        {...panel.triggerProps}
        aria-label="Открыть меню"
        onClick={() => {
          setOpen(true);
        }}
        className={ICON_BUTTON_CLASSES}
      >
        <Menu {...ICON_PROPS} />
      </button>
      {panel.mounted && (
        <MobileMenuContent
          signedIn={signedIn}
          open={open}
          onOpenChange={setOpen}
          onCloseAutoFocus={panel.restoreFocus}
        />
      )}
    </>
  );
}
