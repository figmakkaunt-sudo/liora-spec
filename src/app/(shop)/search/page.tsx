import { Search } from 'lucide-react';
import type { Metadata } from 'next';

import { EmptyState } from '@/components/common/empty-state';
import { CatalogView } from '@/components/shop/catalog/catalog-view';
import { getServices } from '@/server/container';
import { parseCatalogQuery } from '@/shared/schemas/catalog-query';

const MAX_QUERY_LENGTH = 100;

type SearchPageProps = PageProps<'/search'>;

function searchTextFrom(raw: string | string[] | undefined): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return (value ?? '').trim().slice(0, MAX_QUERY_LENGTH);
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const text = searchTextFrom((await searchParams).q);
  return { title: text ? `Поиск: ${text}` : 'Поиск', robots: { index: false } };
}

/** Поиск по названию, артикулу и вставке (TECH.md §4.1); выдача — как в каталоге, без фильтров. */
export default async function SearchPage({ searchParams }: SearchPageProps) {
  const rawQuery = await searchParams;
  const text = searchTextFrom(rawQuery.q);

  if (!text) {
    return (
      <div className="container-shop">
        <EmptyState
          icon={<Search strokeWidth={1.25} aria-hidden="true" />}
          title="Поиск"
          description="Введите название, артикул или вставку в строке поиска вверху страницы."
        />
      </div>
    );
  }

  const query = parseCatalogQuery(rawQuery);
  const data = getServices().products.getCatalogPage(query, { search: text });
  if (!data) return null;

  return (
    <CatalogView
      data={data}
      query={query}
      basePath="/search"
      title={`Поиск: «${text}»`}
      mode="search"
      extra={{ q: text }}
    />
  );
}
