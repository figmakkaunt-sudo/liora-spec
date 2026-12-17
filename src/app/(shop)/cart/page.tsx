import type { Metadata } from 'next';

import { ScriptHeading } from '@/components/common/script-heading';
import { CartView } from '@/components/shop/cart/cart-view';

export const metadata: Metadata = {
  title: 'Корзина',
  robots: { index: false },
};

/** Корзина (TECH.md §4.5): содержимое — из localStorage, поэтому рендерится на клиенте. */
export default function CartPage() {
  return (
    <div className="container-shop pt-6 pb-section lg:pt-10 lg:pb-section-lg">
      <ScriptHeading as="h1">Корзина</ScriptHeading>
      <CartView />
    </div>
  );
}
