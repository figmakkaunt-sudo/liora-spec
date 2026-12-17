import { ProductGridSkeleton } from '@/components/shop/product-grid';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * Скелетон выдачи каталога для loading.tsx: фильтры и сетка карточек. Баннер не нужен —
 * его рисует layout раздела (CatalogBannerSection) до границы Suspense.
 */
export function CatalogSkeleton() {
  return (
    <div className="container-shop" aria-busy="true" aria-label="Загрузка каталога">
      <div className="mt-10 lg:grid lg:grid-cols-[12.5rem_1fr] lg:gap-14">
        <div className="hidden flex-col gap-4 lg:flex">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-5 w-3/4 bg-surface-muted" />
          ))}
        </div>
        <ProductGridSkeleton count={6} />
      </div>
    </div>
  );
}
