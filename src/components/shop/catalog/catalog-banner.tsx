import { getImageProps } from 'next/image';

import { cn } from '@/lib/utils';

// Фото из docs/image-prompts.md (1.6 и 1.7): широкое 2.5:1 — с 640 px, узкое 16:9 — на телефоне
const WIDE = { src: '/images/catalog-banner-wide.webp', width: 1983, height: 793 };
const NARROW = { src: '/images/catalog-banner-narrow.webp', width: 1672, height: 940 };
// ширина блока — контейнер витрины: не больше 1200 px, поля 16 / 40 px
const SIZES =
  '(min-width: 1280px) 1200px, (min-width: 1024px) calc(100vw - 80px), calc(100vw - 32px)';

/**
 * Широкий баннер над каталогом (TECH.md §4.3.1) — декоративное фото. Рендерится в layout раздела,
 * до границы Suspense: виден сразу и становится LCP страницы (этап 10). Кадр прижат к верху —
 * при обрезке до 21:9 и 3:1 губы и колье модели остаются в кадре.
 */
export function CatalogBanner({ className }: { className?: string }) {
  const common = { alt: '', sizes: SIZES, fetchPriority: 'high', loading: 'eager' } as const;
  const { props: wide } = getImageProps({ ...common, ...WIDE });
  const {
    props: { src, alt, ...narrow },
  } = getImageProps({ ...common, ...NARROW });

  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative aspect-16/9 overflow-hidden bg-surface-muted sm:aspect-21/9 lg:aspect-3/1',
        className,
      )}
    >
      <picture>
        <source media="(min-width: 640px)" srcSet={wide.srcSet} sizes={SIZES} />
        <img
          {...narrow}
          src={src}
          alt={alt}
          className="absolute inset-0 size-full object-cover object-top"
        />
      </picture>
    </div>
  );
}

/** Баннер в layout раздела (каталог, новинки): над выдачей и над её скелетоном из loading.tsx. */
export function CatalogBannerSection() {
  return (
    <div className="container-shop pt-6 lg:pt-8">
      <CatalogBanner />
    </div>
  );
}
