'use client';

import { ShoppingBag } from 'lucide-react';
import dynamic from 'next/dynamic';

import { CountBadge } from '@/components/common/count-badge';
import { ICON_BUTTON_CLASSES, ICON_PROPS } from '@/components/common/icon-button';
import { useLazyPanel } from '@/hooks/use-lazy-panel';
import { ITEM_FORMS, pluralize } from '@/lib/pluralize';
import { CART_LINK } from '@/shared/constants/navigation';
import { useCartCount } from '@/stores/cart.store';
import { usePanel } from '@/stores/ui.store';

const loadPanel = () => import('@/components/shop/cart/cart-sheet-panel');
const CartSheetPanel = dynamic(() => loadPanel().then((module) => module.CartSheetPanel), {
  ssr: false,
});

/** Иконка корзины в шапке со счётчиком; мини-корзина (TECH.md §4.1, §4.5) грузится при открытии. */
export function CartSheet() {
  const [open, setOpen] = usePanel('cart');
  const count = useCartCount();
  const panel = useLazyPanel(open, loadPanel);

  return (
    <>
      <button
        type="button"
        {...panel.triggerProps}
        aria-label={cartLabel(count)}
        onClick={() => {
          setOpen(true);
        }}
        className={ICON_BUTTON_CLASSES}
      >
        <ShoppingBag {...ICON_PROPS} />
        <CountBadge count={count} />
      </button>
      {panel.mounted && (
        <CartSheetPanel open={open} onOpenChange={setOpen} onCloseAutoFocus={panel.restoreFocus} />
      )}
    </>
  );
}

function cartLabel(count: number | null): string {
  return count
    ? `${CART_LINK.label}, ${String(count)} ${pluralize(count, ITEM_FORMS)}`
    : CART_LINK.label;
}
