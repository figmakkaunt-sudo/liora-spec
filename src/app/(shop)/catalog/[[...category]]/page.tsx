import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { CatalogView } from '@/components/shop/catalog/catalog-view';
import { pageMetadata } from '@/lib/page-metadata';
import { getServices } from '@/server/container';
import { CATALOG_PATH } from '@/shared/constants/navigation';
import { parseCatalogQuery } from '@/shared/schemas/catalog-query';

import { categorySlugFrom } from './category-slug';

type CatalogPageProps = PageProps<'/catalog/[[...category]]'>;

export async function generateMetadata({ params }: CatalogPageProps): Promise<Metadata> {
  const slug = categorySlugFrom((await params).category);
  if (slug === null) {
    return pageMetadata({
      title: 'Каталог',
      description:
        'Каталог ювелирных украшений LIORA: кольца, серьги, браслеты, колье и сертификаты.',
      path: CATALOG_PATH,
    });
  }
  const category = slug ? getServices().categories.getActiveBySlug(slug) : null;
  if (!category) return { title: 'Страница не найдена' };

  // фильтры и страница — в параметрах URL; канонический адрес категории — без них
  return pageMetadata({
    title: category.name,
    description:
      category.description ??
      `${category.name} LIORA из золота, серебра и платины — каталог с ценами.`,
    path: `${CATALOG_PATH}/${category.slug}`,
    images: category.imageUrl ? [{ url: category.imageUrl }] : [],
  });
}

export default async function CatalogPage({ params, searchParams }: CatalogPageProps) {
  const [{ category: segments }, rawQuery] = await Promise.all([params, searchParams]);
  const slug = categorySlugFrom(segments);
  if (slug === undefined) notFound();

  const query = parseCatalogQuery(rawQuery);
  const data = getServices().products.getCatalogPage(query, slug ? { categorySlug: slug } : {});
  if (!data) notFound();

  return (
    <CatalogView
      data={data}
      query={query}
      basePath={slug ? `/catalog/${slug}` : '/catalog'}
      title={data.category?.name ?? 'Каталог'}
      mode="catalog"
      banner={false}
    />
  );
}
