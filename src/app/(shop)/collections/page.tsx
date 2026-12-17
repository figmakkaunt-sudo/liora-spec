import type { Metadata } from 'next';
import Link from 'next/link';

import { ArchImage } from '@/components/common/arch-image';
import { ScriptHeading } from '@/components/common/script-heading';
import { buildCatalogHref } from '@/lib/catalog-href';
import { pageMetadata } from '@/lib/page-metadata';
import { pluralize, PRODUCT_FORMS } from '@/lib/pluralize';
import { getServices } from '@/server/container';
import { DEFAULT_CATALOG_QUERY } from '@/shared/utils/catalog-query';

export const metadata: Metadata = pageMetadata({
  title: 'Коллекции',
  description: 'Коллекции украшений LIORA: Классика, Минимализм, Зодиак, Жардин, Плаза',
  path: '/collections',
});

/** Коллекции (решение заказчика): карточки со ссылками на каталог с фильтром по коллекции. */
export default function CollectionsPage() {
  const collections = getServices().collections.listCards();

  return (
    <div className="container-shop py-section lg:py-section-lg">
      <ScriptHeading as="h1">Коллекции</ScriptHeading>
      <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-y-16">
        {collections.map((collection, index) => (
          <li key={collection.id}>
            <Link
              href={buildCatalogHref('/catalog', {
                ...DEFAULT_CATALOG_QUERY,
                collection: [collection.slug],
              })}
              className="group flex flex-col gap-5"
            >
              <ArchImage
                src={collection.cover?.src ?? null}
                alt={collection.cover?.alt ?? collection.name}
                sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                // первая обложка — на первом экране при любой ширине (LCP страницы)
                preload={index === 0}
                outline={index % 2 === 0 ? 'right' : 'left'}
                className="aspect-4/5 w-full"
              />
              <div className="flex flex-col gap-1.5">
                <h2 className="font-display text-title font-medium group-hover:text-link lg:text-title-lg">
                  {collection.name}
                </h2>
                {collection.description && (
                  <p className="text-text-muted">{collection.description}</p>
                )}
                <p className="text-caption text-text-muted">
                  {collection.productCount} {pluralize(collection.productCount, PRODUCT_FORMS)}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
