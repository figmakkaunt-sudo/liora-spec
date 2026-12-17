'use client';

import { useId, useRef, useState } from 'react';

import { OvalButton } from '@/components/common/oval-button';
import { FavoriteButton } from '@/components/shop/favorite-button';
import { SizeSelector } from '@/components/shop/product/size-selector';
import { useAddToCart } from '@/hooks/use-add-to-cart';
import { cn } from '@/lib/utils';
import type { ProductDetailsDto } from '@/shared/dto/catalog.dto';
import type { CartProductInfo } from '@/stores/cart-items';

export type PurchaseProduct = CartProductInfo &
  Pick<ProductDetailsDto, 'hasSizes' | 'sizeTitle' | 'variants'>;

type ProductPurchaseProps = {
  product: PurchaseProduct;
};

/**
 * Выбор размера, «Купить» и «В избранное» (TECH.md §4.4): размеры без остатка недоступны;
 * «Купить» без размера подсвечивает блок и подсказывает «Выберите размер»,
 * с размером — кладёт в корзину и показывает тост «Перейти в корзину».
 */
export function ProductPurchase({ product }: ProductPurchaseProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const sizesRef = useRef<HTMLDivElement>(null);
  const addToCart = useAddToCart();
  const titleId = useId();
  const hintId = useId();

  const sizes = product.variants.filter((variant) => variant.size !== null);
  const soldOut = product.variants.every((variant) => variant.stock === 0);

  const handleBuy = () => {
    const variant = product.hasSizes
      ? sizes.find((candidate) => candidate.variantId === selectedId)
      : product.variants[0];
    if (variant) {
      addToCart(product, variant);
      return;
    }
    setShowHint(true);
    sizesRef.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
  };

  return (
    <div className="flex flex-col gap-8">
      {product.hasSizes && (
        <div>
          <p id={titleId} className="mb-3">
            {product.sizeTitle}:
          </p>
          <SizeSelector
            ref={sizesRef}
            aria-labelledby={titleId}
            aria-describedby={showHint ? hintId : undefined}
            sizes={sizes}
            selectedId={selectedId}
            onSelect={(variant) => {
              setSelectedId(variant.variantId);
              setShowHint(false);
            }}
            className={cn(
              '-m-1 rounded-field p-1 transition-shadow',
              showHint && 'ring-1 ring-danger',
            )}
          />
          {showHint && (
            <p id={hintId} role="alert" className="mt-2 text-caption text-danger">
              Выберите размер
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-10 gap-y-5">
        <OvalButton onClick={handleBuy} disabled={soldOut}>
          {soldOut ? 'Нет в наличии' : 'Купить'}
        </OvalButton>
        <FavoriteButton productId={product.id} productName={product.name} variant="text" />
      </div>
    </div>
  );
}
