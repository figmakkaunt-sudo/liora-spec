import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { ContentPage } from '@/components/shop/content/content-page';
import { InfoLayout } from '@/components/shop/content/info-layout';
import { INFO_PAGE_CONTENT } from '@/components/shop/info/info-pages';
import { pageMetadata } from '@/lib/page-metadata';
import { INFO_PAGES, infoPath, type InfoSlug } from '@/shared/constants/navigation';

type InfoPageProps = PageProps<'/info/[slug]'>;

function findSlug(raw: string): InfoSlug | null {
  return INFO_PAGES.find((page) => page.slug === raw)?.slug ?? null;
}

export function generateStaticParams() {
  return INFO_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: InfoPageProps): Promise<Metadata> {
  const slug = findSlug((await params).slug);
  if (!slug) return { title: 'Страница не найдена' };
  const page = INFO_PAGE_CONTENT[slug];
  return pageMetadata({ title: page.title, description: page.description, path: infoPath(slug) });
}

/** Доставка, оплата, FAQ, размеры, гарантия (TECH.md §4.10); неизвестный раздел — 404. */
export default async function InfoPage({ params }: InfoPageProps) {
  const slug = findSlug((await params).slug);
  if (!slug) notFound();
  const page = INFO_PAGE_CONTENT[slug];

  return (
    <ContentPage title={page.title}>
      <InfoLayout current={slug}>{page.content()}</InfoLayout>
    </ContentPage>
  );
}
