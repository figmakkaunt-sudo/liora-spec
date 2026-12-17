import type { Metadata } from 'next';

import { DEFAULT_OG_IMAGE } from '@/shared/constants/site-photos';
import { STORE } from '@/shared/constants/store';

/**
 * Метаданные страницы витрины (TECH.md §7 «SEO»): заголовок по шаблону «… — LIORA», описание,
 * канонический адрес и Open Graph (siteName, locale и картинка по умолчанию задаются здесь —
 * Next не сливает openGraph страницы с корневым). Без своих фото превью — DEFAULT_OG_IMAGE.
 */
export function pageMetadata({
  title,
  description,
  path,
  images = [],
}: {
  title: string;
  description: string;
  path: string;
  /** Фото для превью ссылки; относительные пути дополняет metadataBase */
  images?: readonly { url: string; width?: number; height?: number }[];
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} — ${STORE.name}`,
      description,
      url: path,
      siteName: STORE.name,
      locale: 'ru_RU',
      type: 'website',
      images: images.length > 0 ? [...images] : [DEFAULT_OG_IMAGE],
    },
  };
}
