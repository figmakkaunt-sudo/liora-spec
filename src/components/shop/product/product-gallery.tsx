'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';

import { ImagePlaceholder } from '@/components/common/image-placeholder';
import { cn } from '@/lib/utils';
import type { ProductImageDto } from '@/shared/dto/catalog.dto';

// Карусель видна только до lg: на desktop она скрыта, и браузер возьмёт самый маленький вариант
// фото (preload первого слайда не тянет 1600 px). Слайд — во всю ширину экрана (-mx-4),
// на планшете — колонка рядом с описанием.
const MOBILE_SLIDE_SIZES = '(min-width: 1024px) 1px, (min-width: 768px) 50vw, 100vw';
// Крупное фото desktop — наоборот: на mobile скрыто, и загрузка не должна тянуть большой вариант
const DESKTOP_MAIN_SIZES = '(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 1px';

type ProductGalleryProps = {
  images: readonly ProductImageDto[];
  name: string;
};

/**
 * Галерея (TECH.md §4.4): desktop — миниатюры слева и крупное фото;
 * mobile — свайп-карусель на CSS scroll-snap с точками-индикаторами.
 */
export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const current = images[active] ?? images[0];

  if (!current) {
    return (
      <div className="aspect-square border border-border">
        <ImagePlaceholder label={name} />
      </div>
    );
  }

  const scrollToSlide = (index: number) => {
    const scroller = scrollerRef.current;
    scroller?.scrollTo({ left: index * scroller.clientWidth, behavior: 'smooth' });
  };

  return (
    <div>
      <div className="lg:hidden">
        <div
          ref={scrollerRef}
          onScroll={(event) => {
            const { scrollLeft, clientWidth } = event.currentTarget;
            setActive(Math.round(scrollLeft / clientWidth));
          }}
          aria-roledescription="карусель"
          aria-label={`Фото: ${name}`}
          className="-mx-4 scrollbar-none flex snap-x snap-mandatory overflow-x-auto md:mx-0"
        >
          {images.map((image, index) => (
            <div
              key={image.src}
              role="group"
              aria-roledescription="слайд"
              aria-label={`${String(index + 1)} из ${String(images.length)}`}
              className="relative aspect-square w-full shrink-0 snap-center bg-surface-muted"
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes={MOBILE_SLIDE_SIZES}
                preload={index === 0}
                fetchPriority={index === 0 ? 'high' : undefined}
                className="object-cover"
              />
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <div className="mt-2 flex justify-center gap-0.5">
            {images.map((image, index) => (
              <button
                key={image.src}
                type="button"
                aria-label={`Показать фото ${String(index + 1)}`}
                aria-current={index === active}
                onClick={() => {
                  scrollToSlide(index);
                }}
                // мишень 24×24 px (WCAG 2.5.8), видимая точка — 8 px
                className="inline-flex size-6 items-center justify-center rounded-pill focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'size-2 rounded-pill transition-colors',
                    index === active ? 'bg-accent-strong' : 'bg-border',
                  )}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="hidden gap-5 lg:grid lg:grid-cols-[7.5rem_1fr]">
        <ul className="flex flex-col gap-5" aria-label="Миниатюры">
          {images.map((image, index) => (
            <li key={image.src}>
              <button
                type="button"
                aria-label={`Показать фото ${String(index + 1)}`}
                aria-pressed={index === active}
                onClick={() => {
                  setActive(index);
                }}
                className={cn(
                  'relative block aspect-square w-full overflow-hidden border bg-surface-muted transition-colors',
                  index === active ? 'border-accent' : 'border-border hover:border-accent',
                )}
              >
                <Image src={image.thumbSrc} alt="" fill sizes="120px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
        <div className="relative aspect-square overflow-hidden border border-border bg-surface-muted">
          <Image
            src={current.src}
            alt={current.alt}
            fill
            sizes={DESKTOP_MAIN_SIZES}
            // первый экран desktop: без ленивой загрузки
            loading="eager"
            className="object-cover"
          />
        </div>
      </div>
    </div>
  );
}
