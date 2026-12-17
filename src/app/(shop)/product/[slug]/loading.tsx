import { Skeleton } from '@/components/ui/skeleton';

export default function ProductLoading() {
  return (
    <div className="container-shop pt-4 lg:pt-6" aria-busy="true" aria-label="Загрузка товара">
      <Skeleton className="h-4 w-40 bg-surface-muted" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
        <Skeleton className="aspect-square rounded-none bg-surface-muted" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-8 w-4/5 bg-surface-muted" />
          <Skeleton className="h-4 w-1/3 bg-surface-muted" />
          <Skeleton className="h-6 w-1/4 bg-surface-muted" />
          <Skeleton className="mt-4 h-24 w-full bg-surface-muted" />
          <Skeleton className="mt-4 h-14 w-48 rounded-pill bg-surface-muted" />
        </div>
      </div>
    </div>
  );
}
