'use client';

import { X } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { ScriptHeading } from '@/components/common/script-heading';
import { FilterCheckboxes, sizeColumns } from '@/components/shop/catalog/filter-checkboxes';
import { PriceRangeFilter } from '@/components/shop/catalog/price-range-filter';
import { toggleValue, useCatalogNavigation } from '@/hooks/use-catalog-navigation';
import { cn } from '@/lib/utils';
import type { MetalCode } from '@/shared/constants/catalog';
import type { CatalogFacetsDto } from '@/shared/dto/catalog.dto';
import { hasActiveFilters, type CatalogQuery } from '@/shared/utils/catalog-query';

type CatalogFiltersProps = {
  facets: CatalogFacetsDto;
  query: CatalogQuery;
  basePath: string;
  /** null — общий каталог или новинки */
  activeCategorySlug: string | null;
  total: number;
  /** На /new категорий в фильтре нет (TECH.md §4.3.4) */
  showCategories: boolean;
};

/** Левая колонка фильтров каталога (desktop, TECH.md §4.3.1). Применяется сразу. */
export function CatalogFilters({
  facets,
  query,
  basePath,
  activeCategorySlug,
  total,
  showCategories,
}: CatalogFiltersProps) {
  const { update, isPending } = useCatalogNavigation(basePath, query);

  return (
    <div
      className={cn('flex flex-col gap-10 transition-opacity', isPending && 'opacity-60')}
      aria-busy={isPending}
    >
      {showCategories && (
        <FilterSection title="Категории">
          <ul className="flex flex-col gap-1.5">
            {facets.categories.map((category) => {
              const active = category.slug === activeCategorySlug;
              return (
                <li key={category.id}>
                  <Link
                    href={`/catalog/${category.slug}`}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex justify-between gap-3 hover:text-link',
                      active && 'font-medium',
                    )}
                  >
                    {category.name}
                    {active && <span>{total}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </FilterSection>
      )}

      {facets.collections.length > 0 && (
        <FilterSection title="Коллекции">
          <ul className="flex flex-col gap-1.5">
            {facets.collections.map((collection) => {
              const selected = query.collection.includes(collection.slug);
              return (
                <li key={collection.id}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      update({ collection: toggleValue(query.collection, collection.slug) });
                    }}
                    className={cn('text-left hover:text-link', selected && 'font-medium')}
                  >
                    {collection.name}
                  </button>
                </li>
              );
            })}
          </ul>
        </FilterSection>
      )}

      {facets.priceRange && (
        <FilterSection title="Цена">
          <PriceRangeFilter
            key={`${String(query.priceMin)}-${String(query.priceMax)}`}
            range={facets.priceRange}
            value={query}
            onCommit={(bounds) => {
              update(bounds);
            }}
          />
        </FilterSection>
      )}

      {facets.sizes.length > 0 && (
        <FilterSection title={facets.sizeTitle}>
          <FilterCheckboxes
            legend={facets.sizeTitle}
            columns={sizeColumns(facets.sizes)}
            options={facets.sizes}
            selected={query.size}
            onToggle={(size) => {
              update({ size: toggleValue(query.size, size) });
            }}
          />
        </FilterSection>
      )}

      {facets.metals.length > 0 && (
        <FilterSection title="Металл">
          <FilterCheckboxes<MetalCode>
            legend="Металл"
            options={facets.metals.map((metal) => ({ value: metal.code, label: metal.name }))}
            selected={query.metal}
            onToggle={(metal) => {
              update({ metal: toggleValue(query.metal, metal) });
            }}
          />
        </FilterSection>
      )}

      {hasActiveFilters(query) && (
        <Link
          href={basePath}
          className="flex items-center gap-2 text-caption text-text-muted hover:text-link"
        >
          <X size={14} strokeWidth={1.25} aria-hidden="true" />
          Сбросить фильтры
        </Link>
      )}
    </div>
  );
}

function FilterSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <ScriptHeading as="h2" size="title" className="lg:text-title">
        {title}
      </ScriptHeading>
      {children}
    </section>
  );
}
