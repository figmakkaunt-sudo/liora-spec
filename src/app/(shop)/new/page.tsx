import type { Metadata } from 'next';

import { CatalogView } from '@/components/shop/catalog/catalog-view';
import { pageMetadata } from '@/lib/page-metadata';
import { getServices } from '@/server/container';
import { parseCatalogQuery } from '@/shared/schemas/catalog-query';

export const metadata: Metadata = pageMetadata({
  title: 'Новинки',
  description: 'Новые украшения LIORA: кольца, серьги, браслеты и колье последних коллекций.',
  path: '/new',
});

/** Каталог с предустановленным is_new = 1, без фильтра категорий (TECH.md §4.3.4). */
export default async function NewArrivalsPage({ searchParams }: PageProps<'/new'>) {
  const query = parseCatalogQuery(await searchParams);
  const data = getServices().products.getCatalogPage(query, { onlyNew: true });
  if (!data) return null;

  return (
    <CatalogView
      data={data}
      query={query}
      basePath="/new"
      title="Новинки"
      mode="new"
      banner={false}
    />
  );
}
