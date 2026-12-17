import Image from 'next/image';
import Link from 'next/link';

import { ImagePlaceholder } from '@/components/common/image-placeholder';
import { Price } from '@/components/common/price';
import { SectionDivider } from '@/components/common/section-divider';
import { ProductCardActions } from '@/components/shop/product-card-actions';
import { cn } from '@/lib/utils';
import type { ProductCardDto } from '@/shared/dto/catalog.dto';

type ProductCardProps = {
  product: ProductCardDto;
  /** arch — скруглённый верх (каталог), rect — прямоугольная (главная, похожие) */
  variant?: 'arch' | 'rect';
  /** Атрибут sizes для next/image — ширина карточки в сетке */
  imageSizes: string;
  /**
   * Загрузка фото: preload — LCP страницы (первая карточка выдачи), eager — прочие карточки
   * первого экрана, lazy — остальные
   */
  imageLoading?: ImageLoading;
};

export type ImageLoading = 'preload' | 'eager' | 'lazy';

/** Карточка товара в сетке (TECH.md §4.3.3). */
export function ProductCard({
  product,
  variant = 'arch',
  imageSizes,
  imageLoading = 'lazy',
}: ProductCardProps) {
  const href = `/product/${product.slug}`;

  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden border border-border bg-bg',
        variant === 'arch' && 'rounded-t-card-arch',
      )}
    >
      {/* фото дублирует ссылку названия — для скринридера и Tab оставляем одну */}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-square overflow-hidden bg-surface-muted"
      >
        {product.image ? (
          <>
            <Image
              src={product.image.thumbSrc}
              alt=""
              fill
              sizes={imageSizes}
              preload={imageLoading === 'preload'}
              // LCP выдачи: без высокого приоритета preload встаёт в очередь за скриптами
              fetchPriority={imageLoading === 'preload' ? 'high' : undefined}
              loading={imageLoading === 'eager' ? 'eager' : undefined}
              className="object-cover transition-transform duration-400 ease-out group-hover:scale-104"
            />
            {product.hoverImage && (
              // второе фото нужно только для наведения: на сенсорных экранах оно скрыто
              // и как lazy-картинка вовсе не грузится (минус запрос на каждую карточку)
              <Image
                src={product.hoverImage.thumbSrc}
                alt=""
                fill
                sizes={imageSizes}
                className="hidden object-cover opacity-0 transition-[opacity,transform] duration-400 ease-out group-hover:scale-104 group-hover:opacity-100 [@media(hover:hover)]:block"
              />
            )}
          </>
        ) : (
          <ImagePlaceholder label={product.name} />
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 border-t border-border px-3 pt-3 pb-2 lg:px-4">
        <h3 className="line-clamp-2 text-caption leading-snug lg:text-body">
          <Link
            href={href}
            className="hover:text-link focus-visible:outline-2 focus-visible:outline-ring"
          >
            {product.name}
          </Link>
        </h3>
        <SectionDivider variant="dots" />
        <div className="mt-auto flex items-end justify-between gap-2">
          <Price value={product.price} oldValue={product.oldPrice} />
          <ProductCardActions product={product} />
        </div>
      </div>
    </article>
  );
}
