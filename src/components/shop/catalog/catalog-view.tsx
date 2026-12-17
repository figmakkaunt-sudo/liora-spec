import { SearchX } from 'lucide-react';
import Link from 'next/link';

import { EmptyState } from '@/components/common/empty-state';
import { Pagination } from '@/components/common/pagination';
import { ScriptHeading } from '@/components/common/script-heading';
import { CatalogBanner } from '@/components/shop/catalog/catalog-banner';
import { CatalogFilters } from '@/components/shop/catalog/catalog-filters';
import { CategoryMenu } from '@/components/shop/catalog/category-menu';
import { FilterSheet } from '@/components/shop/catalog/filter-sheet';
import { SortSelect } from '@/components/shop/catalog/sort-select';
import { ProductGrid } from '@/components/shop/product-grid';
import { catalogSearchParams } from '@/lib/catalog-href';
import { cn } from '@/lib/utils';
import type { CatalogPageDto } from '@/shared/dto/catalog.dto';
import { hasActiveFilters, type CatalogQuery } from '@/shared/utils/catalog-query';

type CatalogViewProps = {
  data: CatalogPageDto;
  query: CatalogQuery;
  basePath: string;
  title: string;
  /** catalog — категория или весь каталог; new — новинки; search — результаты поиска без фильтров */
  mode: 'catalog' | 'new' | 'search';
  /** Параметры страницы помимо фильтров (q на странице поиска) */
  extra?: Readonly<Record<string, string>>;
  /** false — баннер уже отрисовал layout раздела, до границы Suspense (каталог, новинки) */
  banner?: boolean;
};

/**
 * Выдача каталога (TECH.md §4.3): desktop — баннер, фильтры слева, сортировка над сеткой 3×3;
 * mobile — баннер, «Категория ⌄ / Фильтр ⌄», заголовок со счётчиком, сетка 2 колонки.
 */
export function CatalogView({
  data,
  query,
  basePath,
  title,
  mode,
  extra,
  banner = true,
}: CatalogViewProps) {
  const withFilters = mode !== 'search';
  const activeSlug = data.category?.slug ?? null;

  return (
    <div className={cn('container-shop', banner && 'pt-6 lg:pt-8')}>
      {banner && <CatalogBanner />}

      {withFilters && (
        <div className="grid grid-cols-2 gap-6 border-b border-border-subtle lg:hidden">
          {mode === 'catalog' ? (
            <CategoryMenu categories={data.facets.categories} activeSlug={activeSlug} />
          ) : (
            <span />
          )}
          <FilterSheet facets={data.facets} query={query} basePath={basePath} />
        </div>
      )}

      <div className="mt-6 flex items-baseline justify-between gap-4 lg:mt-10">
        <ScriptHeading as="h1" size="section" className={withFilters ? 'lg:sr-only' : undefined}>
          {title}
        </ScriptHeading>
        <span
          className="text-body text-text-muted lg:hidden"
          aria-label={`Найдено товаров: ${String(data.total)}`}
        >
          {data.total}
        </span>
      </div>

      <div
        className={
          withFilters ? 'mt-6 lg:mt-0 lg:grid lg:grid-cols-[12.5rem_1fr] lg:gap-14' : 'mt-6'
        }
      >
        {withFilters && (
          <aside aria-label="Фильтры" className="hidden lg:block lg:pt-12">
            <CatalogFilters
              facets={data.facets}
              query={query}
              basePath={basePath}
              activeCategorySlug={activeSlug}
              total={data.total}
              showCategories={mode === 'catalog'}
            />
          </aside>
        )}

        <div>
          <div className="mb-4 hidden justify-end lg:flex">
            <SortSelect query={query} basePath={basePath} {...(extra && { extra })} />
          </div>

          {data.items.length > 0 ? (
            <>
              {/* названия карточек — h3: без h2 между ними и h1 нарушался бы порядок заголовков */}
              <h2 className="sr-only">Украшения</h2>
              {/* LCP выдачи — баннер: карточкам первого ряда preload не нужен */}
              <ProductGrid products={data.items} aboveFoldCount={3} lcpCard={false} />
            </>
          ) : (
            <EmptyState
              icon={<SearchX strokeWidth={1.25} aria-hidden="true" />}
              title="Ничего не найдено"
              description={
                hasActiveFilters(query)
                  ? 'Попробуйте смягчить фильтры — подходящие украшения обязательно найдутся.'
                  : 'В этом разделе пока нет украшений.'
              }
              action={
                hasActiveFilters(query) ? (
                  <Link
                    href={basePath}
                    className="border-b border-border pb-0.5 hover:border-link hover:text-link"
                  >
                    Сбросить фильтры
                  </Link>
                ) : undefined
              }
              className="py-section"
            />
          )}

          <Pagination
            page={data.page}
            totalPages={data.pageCount}
            pathname={basePath}
            searchParams={catalogSearchParams(query, extra)}
            className="mt-10 lg:mt-14"
          />
        </div>
      </div>
    </div>
  );
}
