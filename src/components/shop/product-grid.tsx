import { ProductCard, type ImageLoading } from '@/components/shop/product-card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { ProductCardDto } from '@/shared/dto/catalog.dto';

type ProductGridProps = {
  products: readonly ProductCardDto[];
  variant?: 'arch' | 'rect';
  /** Колонок на desktop: 3 — каталог, 4 — похожие товары */
  columns?: 3 | 4;
  /** Сколько первых карточек на первом экране: первая — preload (LCP), остальные — без lazy */
  aboveFoldCount?: number;
  /** false — LCP страницы не карточка (баннер каталога): первому ряду хватает eager */
  lcpCard?: boolean;
  className?: string;
};

// 768–1023 px: 3–4 колонки вместо растянутых двух (этап 10)
const COLUMN_CLASSES = { 3: 'md:grid-cols-3', 4: 'md:grid-cols-4' } as const;
const GRID_CLASSES = 'grid grid-cols-2 gap-3 lg:gap-6';
const IMAGE_SIZES = {
  3: '(min-width: 1024px) 300px, (min-width: 768px) 33vw, 50vw',
  4: '(min-width: 1024px) 270px, (min-width: 768px) 25vw, 50vw',
} as const;

function imageLoadingAt(index: number, aboveFoldCount: number, lcpCard: boolean): ImageLoading {
  if (index >= aboveFoldCount) return 'lazy';
  return index === 0 && lcpCard ? 'preload' : 'eager';
}

/** Сетка карточек: 2 колонки на mobile (gap 12px), 3–4 на desktop (gap 24px). */
export function ProductGrid({
  products,
  variant = 'arch',
  columns = 3,
  aboveFoldCount = 0,
  lcpCard = true,
  className,
}: ProductGridProps) {
  return (
    <ul className={cn(GRID_CLASSES, COLUMN_CLASSES[columns], className)}>
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductCard
            product={product}
            variant={variant}
            imageSizes={IMAGE_SIZES[columns]}
            imageLoading={imageLoadingAt(index, aboveFoldCount, lcpCard)}
          />
        </li>
      ))}
    </ul>
  );
}

type ProductGridSkeletonProps = Pick<ProductGridProps, 'variant' | 'columns' | 'className'> & {
  count: number;
};

/** Заглушка сетки той же раскладки, пока карточки грузятся. */
export function ProductGridSkeleton({
  count,
  variant = 'arch',
  columns = 3,
  className,
}: ProductGridSkeletonProps) {
  return (
    <ul aria-hidden="true" className={cn(GRID_CLASSES, COLUMN_CLASSES[columns], className)}>
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="flex flex-col gap-3">
          <Skeleton
            className={cn(
              'aspect-square rounded-none bg-surface-muted',
              variant === 'arch' && 'rounded-t-card-arch',
            )}
          />
          <Skeleton className="h-4 w-4/5 bg-surface-muted" />
          <Skeleton className="h-4 w-1/3 bg-surface-muted" />
        </li>
      ))}
    </ul>
  );
}
