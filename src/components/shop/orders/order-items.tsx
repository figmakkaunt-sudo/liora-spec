import Image from 'next/image';
import Link from 'next/link';

import { ImagePlaceholder } from '@/components/common/image-placeholder';
import { formatPrice } from '@/lib/format-price';
import type { OrderItemDto } from '@/shared/dto/order.dto';

/** Позиции заказа — снимок на момент заказа: название, размер, артикул, цена, количество. */
export function OrderItems({ items }: { items: readonly OrderItemDto[] }) {
  return (
    <ul className="divide-y divide-border-subtle border-y border-border-subtle">
      {items.map((item) => (
        <li key={item.id} className="flex gap-4 py-4">
          <div className="relative size-16 shrink-0 overflow-hidden bg-surface-muted lg:size-18">
            {item.imageSrc ? (
              <Image src={item.imageSrc} alt="" fill sizes="72px" className="object-cover" />
            ) : (
              <ImagePlaceholder />
            )}
          </div>
          <div className="flex min-w-0 flex-1 justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="leading-snug">
                {item.productSlug ? (
                  <Link
                    href={`/product/${item.productSlug}`}
                    className="hover:text-link focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {item.name}
                  </Link>
                ) : (
                  item.name
                )}
              </p>
              {item.sizeLabel && <p className="text-caption">Размер: {item.sizeLabel}</p>}
              <p className="text-caption text-text-muted">Артикул: {item.sku}</p>
              <p className="text-caption text-text-muted">
                {item.quantity} × {formatPrice(item.unitPrice)}
              </p>
            </div>
            <p className="font-display text-price font-medium whitespace-nowrap">
              {formatPrice(item.lineTotal)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
