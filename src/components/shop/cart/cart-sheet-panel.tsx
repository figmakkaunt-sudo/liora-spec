'use client';

import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';

import { EmptyState } from '@/components/common/empty-state';
import { OvalButton } from '@/components/common/oval-button';
import { ScriptHeading } from '@/components/common/script-heading';
import { CartLine } from '@/components/shop/cart/cart-line';
import { OrderTotals } from '@/components/shop/order-totals';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useCartRefresh } from '@/hooks/use-cart-refresh';
import type { LazyPanelProps } from '@/hooks/use-lazy-panel';
import { CART_LINK, CATALOG_PATH, CHECKOUT_LINK } from '@/shared/constants/navigation';
import { countItems, summarizeCart } from '@/stores/cart-items';
import { useCartItems } from '@/stores/cart.store';

/** Мини-корзина (TECH.md §4.5) — отдельный чанк, грузится при первом открытии. */
export function CartSheetPanel({ open, onOpenChange, onCloseAutoFocus }: LazyPanelProps) {
  useCartRefresh(open);

  const close = () => {
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        onCloseAutoFocus={onCloseAutoFocus}
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md"
      >
        <SheetHeader className="border-b border-border px-5 py-4">
          <SheetTitle asChild>
            <ScriptHeading as="h2" size="title">
              Корзина
            </ScriptHeading>
          </SheetTitle>
          <SheetDescription className="sr-only">Товары, добавленные в корзину</SheetDescription>
        </SheetHeader>
        <MiniCartBody onNavigate={close} />
      </SheetContent>
    </Sheet>
  );
}

function MiniCartBody({ onNavigate }: { onNavigate: () => void }) {
  const items = useCartItems();
  if (items === null) return null;

  if (items.length === 0) {
    return (
      <EmptyState
        title="Корзина пуста"
        description="Добавьте украшения из каталога — они появятся здесь"
        icon={<ShoppingBag strokeWidth={1.25} aria-hidden="true" />}
        action={
          <OvalButton href={CATALOG_PATH} onClick={onNavigate}>
            В каталог
          </OvalButton>
        }
        className="px-5 py-16 lg:py-16"
      />
    );
  }

  const summary = summarizeCart(items);
  const hasExcluded = summary.count < countItems(items);

  return (
    <>
      <ul className="flex-1 divide-y divide-border-subtle overflow-y-auto px-5">
        {items.map((item) => (
          <li key={item.variantId}>
            <CartLine item={item} onNavigate={onNavigate} />
          </li>
        ))}
      </ul>
      <SheetFooter className="gap-5 border-t border-border px-5 pt-5 pb-6">
        <div className="flex flex-col gap-1">
          <OrderTotals totals={summary} />
          {hasExcluded && (
            <p className="text-caption text-text-muted">Недоступные товары не войдут в заказ</p>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          {summary.count > 0 ? (
            <OvalButton href={CHECKOUT_LINK.href} onClick={onNavigate}>
              {CHECKOUT_LINK.label}
            </OvalButton>
          ) : (
            <OvalButton disabled>{CHECKOUT_LINK.label}</OvalButton>
          )}
          <Link
            href={CART_LINK.href}
            onClick={onNavigate}
            className="py-2 text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            Перейти в корзину
          </Link>
        </div>
      </SheetFooter>
    </>
  );
}
