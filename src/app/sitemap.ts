import type { MetadataRoute } from 'next';
import { connection } from 'next/server';

import { getEnv } from '@/server/config/env';
import { getServices } from '@/server/container';
import {
  ABOUT_PATH,
  CATALOG_PATH,
  FOOTER_SUPPORT,
  PRIVACY_LINK,
  REVIEWS_PATH,
} from '@/shared/constants/navigation';

type Entry = MetadataRoute.Sitemap[number];

/**
 * sitemap.xml (TECH.md §7, §11.2.9): главная, каталог и активные категории, новинки, коллекции,
 * контентные страницы и все товары витрины (скрытые не попадают) с датой последней правки.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // каталог читается из SQLite при запросе: сборка не открывает БД, данные всегда свежие
  await connection();
  const base = getEnv().APP_URL.replace(/\/$/, '');
  const url = (path: string) => `${base}${path}`;
  const services = getServices();

  const pages: Entry[] = [
    { url: url('/'), changeFrequency: 'daily', priority: 1 },
    { url: url(CATALOG_PATH), changeFrequency: 'daily', priority: 0.9 },
    ...services.categories.listActive().map((category): Entry => ({
      url: url(`${CATALOG_PATH}/${category.slug}`),
      changeFrequency: 'weekly',
      priority: 0.8,
    })),
    { url: url('/new'), changeFrequency: 'daily', priority: 0.8 },
    { url: url('/collections'), changeFrequency: 'weekly', priority: 0.6 },
    { url: url(ABOUT_PATH), changeFrequency: 'monthly', priority: 0.5 },
    { url: url(REVIEWS_PATH), changeFrequency: 'weekly', priority: 0.5 },
    ...[...FOOTER_SUPPORT, PRIVACY_LINK].map((link): Entry => ({
      url: url(link.href),
      changeFrequency: 'monthly',
      priority: 0.3,
    })),
  ];
  const products = services.products.listSitemapEntries().map((product): Entry => ({
    url: url(`/product/${product.slug}`),
    lastModified: product.updatedAt,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));
  return [...pages, ...products];
}
