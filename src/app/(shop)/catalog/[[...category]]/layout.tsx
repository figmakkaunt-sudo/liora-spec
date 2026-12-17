import { notFound } from 'next/navigation';

import { CatalogBannerSection } from '@/components/shop/catalog/catalog-banner';
import { getServices } from '@/server/container';

import { categorySlugFrom } from './category-slug';

/**
 * Проверка категории — до границы Suspense из loading.tsx, чтобы неизвестная или скрытая
 * категория отдавала статус 404, а не 200 с экраном «не найдено». Здесь же баннер: он не зависит
 * от фильтров и виден сразу — содержимое за границей Suspense React показывает не раньше
 * чем через 300 мс после скелетона (этап 10).
 */
export default async function CatalogLayout({
  children,
  params,
}: LayoutProps<'/catalog/[[...category]]'>) {
  const slug = categorySlugFrom((await params).category);
  if (slug === undefined) notFound();
  if (slug !== null && !getServices().categories.getActiveBySlug(slug)) notFound();
  return (
    <>
      <CatalogBannerSection />
      {children}
    </>
  );
}
