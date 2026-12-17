'use client';

import { ShoppingBag } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';

import { FavoriteButton } from '@/components/shop/favorite-button';
import { useAddToCart } from '@/hooks/use-add-to-cart';
import { useLazyPanel } from '@/hooks/use-lazy-panel';
import type { ProductCardDto } from '@/shared/dto/catalog.dto';
import type { CartProductInfo } from '@/stores/cart-items';

const loadPopover = () => import('@/components/shop/size-picker-popover');
const SizePickerPopover = dynamic(() => loadPopover().then((module) => module.SizePickerPopover), {
  ssr: false,
});

const ACTION_CLASSES =
  'inline-flex size-8 items-center justify-center rounded-pill text-text transition-colors duration-200 hover:text-link focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-text';

type ProductCardActionsProps = {
  product: ProductCardDto;
};

/** «Сердце» и «сумка» карточки в сетке (TECH.md §4.3.3). */
export function ProductCardActions({ product }: ProductCardActionsProps) {
  return (
    <div className="-mr-1.5 flex shrink-0 items-center">
      <FavoriteButton
        productId={product.id}
        productName={product.name}
        variant="icon"
        className={ACTION_CLASSES}
      />
      <CartButton product={product} />
    </div>
  );
}

/** Без размеров — сразу в корзину; с размерами — мини-выбор размера в Popover (грузится по клику). */
function CartButton({ product }: ProductCardActionsProps) {
  const addToCart = useAddToCart();
  const [open, setOpen] = useState(false);
  const popover = useLazyPanel(open, loadPopover);

  const info: CartProductInfo = {
    id: product.id,
    slug: product.slug,
    sku: product.sku,
    name: product.name,
    price: product.price,
    oldPrice: product.oldPrice,
    imageSrc: product.image?.thumbSrc ?? null,
  };
  const bag = <ShoppingBag size={18} strokeWidth={1.25} aria-hidden="true" />;
  const [single] = product.variants;

  if (!single || product.variants.every((variant) => variant.stock === 0)) {
    return (
      <button
        type="button"
        disabled
        title="Нет в наличии"
        aria-label={`Нет в наличии: ${product.name}`}
        className={ACTION_CLASSES}
      >
        {bag}
      </button>
    );
  }

  if (!product.hasSizes) {
    return (
      <button
        type="button"
        aria-label={`В корзину: ${product.name}`}
        onClick={() => {
          addToCart(info, single);
        }}
        className={ACTION_CLASSES}
      >
        {bag}
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        {...popover.triggerProps}
        aria-label={`Выбрать размер: ${product.name}`}
        onClick={() => {
          setOpen((current) => !current);
        }}
        className={ACTION_CLASSES}
      >
        {bag}
      </button>
      {popover.mounted && (
        <SizePickerPopover
          anchorRef={popover.triggerRef}
          sizes={product.variants.filter((variant) => variant.size !== null)}
          onSelect={(variant) => {
            addToCart(info, variant);
            setOpen(false);
          }}
          open={open}
          onOpenChange={setOpen}
          onCloseAutoFocus={popover.restoreFocus}
        />
      )}
    </>
  );
}
