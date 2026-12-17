import { X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { ImagePlaceholder } from '@/components/common/image-placeholder';
import { Price } from '@/components/common/price';
import { QuantityStepper } from '@/components/shop/cart/quantity-stepper';
import { formatPrice } from '@/lib/format-price';
import { cn } from '@/lib/utils';
import { MAX_CART_LINE_QUANTITY } from '@/shared/constants/cart';
import type { CartItem } from '@/shared/utils/stored-state';
import { maxQuantityOf } from '@/stores/cart-items';
import { cartActions } from '@/stores/cart.store';

type CartLineProps = {
  item: CartItem;
  /** compact — мини-корзина, full — страница корзины (крупнее фото) */
  size?: 'compact' | 'full';
  /** Переход по ссылке на товар (мини-корзина при этом закрывается) */
  onNavigate?: () => void;
};

/** Позиция корзины (TECH.md §4.5): фото, название, размер, цена, количество, удалить. */
export function CartLine({ item, size = 'compact', onNavigate }: CartLineProps) {
  const href = `/product/${item.slug}`;
  const max = maxQuantityOf(item);
  const purchasable = max > 0;

  return (
    <article className="flex gap-4 py-4 lg:gap-5">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        onClick={onNavigate}
        className={cn(
          'relative shrink-0 overflow-hidden bg-surface-muted',
          size === 'full' ? 'size-24 lg:size-28' : 'size-20',
        )}
      >
        {item.imageSrc ? (
          <Image
            src={item.imageSrc}
            alt=""
            fill
            sizes={size === 'full' ? '112px' : '80px'}
            // на странице корзины миниатюры — первый экран (LCP), ленивая загрузка их задержит
            loading={size === 'full' ? 'eager' : 'lazy'}
            className={cn('object-cover', !purchasable && 'opacity-50 grayscale')}
          />
        ) : (
          <ImagePlaceholder className={cn(!purchasable && 'opacity-50')} />
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className={cn('line-clamp-2 leading-snug', !purchasable && 'text-text-muted')}>
            <Link
              href={href}
              onClick={onNavigate}
              className="hover:text-link focus-visible:outline-2 focus-visible:outline-ring"
            >
              {item.name}
            </Link>
          </h3>
          <button
            type="button"
            aria-label={`Удалить из корзины: ${item.name}`}
            onClick={() => {
              cartActions.remove(item.variantId);
            }}
            className="-mt-1.5 -mr-1.5 inline-flex size-8 shrink-0 items-center justify-center rounded-pill text-text-muted transition-colors hover:text-link focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X size={16} strokeWidth={1.25} aria-hidden="true" />
          </button>
        </div>

        {item.sizeLabel && <p className="text-caption text-text-muted">Размер: {item.sizeLabel}</p>}
        <LineNote item={item} max={max} />

        {purchasable && (
          <div className="mt-auto flex items-end justify-between gap-3 pt-2">
            <QuantityStepper
              value={item.quantity}
              max={max}
              label={item.name}
              onChange={(quantity) => {
                cartActions.setQuantity(item.variantId, quantity);
              }}
            />
            {/* столбиком: рядом со счётчиком помещается и на 360 px */}
            <div className="flex flex-col items-end gap-0.5 text-right">
              <Price
                value={item.price * item.quantity}
                oldValue={lineOldTotal(item)}
                className="flex-col items-end gap-y-0.5"
              />
              {item.quantity > 1 && (
                <span className="text-caption text-text-muted">
                  {formatPrice(item.price)} за шт.
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

/** Почему позицию нельзя купить или увеличить. */
function LineNote({ item, max }: { item: CartItem; max: number }) {
  if (item.status === 'unavailable') {
    return (
      <p className="text-caption text-danger">Товар больше не продаётся — не войдёт в заказ</p>
    );
  }
  if (max === 0) {
    return <p className="text-caption text-danger">Нет в наличии — не войдёт в заказ</p>;
  }
  if (item.quantity >= max) {
    return (
      <p className="text-caption text-text-muted">
        {max < MAX_CART_LINE_QUANTITY
          ? `В наличии ${String(max)} шт.`
          : `Не больше ${String(MAX_CART_LINE_QUANTITY)} шт. одного товара`}
      </p>
    );
  }
  return null;
}

function lineOldTotal(item: CartItem): number | null {
  return item.oldPrice === null ? null : item.oldPrice * item.quantity;
}
