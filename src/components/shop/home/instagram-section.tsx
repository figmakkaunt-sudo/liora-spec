import Image from 'next/image';

import { ScriptHeading } from '@/components/common/script-heading';
import { cn } from '@/lib/utils';
import { SITE_PHOTOS } from '@/shared/constants/site-photos';

/**
 * «Наш Instagram» (TECH.md §4.2.6): 4 квадрата в ряд (с планшета), на mobile — горизонтальная прокрутка.
 * Ссылки — заглушки «#»; вместо постов — лайфстайл-фото из SITE_PHOTOS.
 */
export function InstagramSection() {
  return (
    <section aria-labelledby="home-instagram">
      <div className="container-shop">
        <ScriptHeading id="home-instagram">Наш instagram</ScriptHeading>
      </div>
      <ul className="container-shop mt-8 scrollbar-none flex snap-x scroll-px-4 gap-3 overflow-x-auto md:grid md:grid-cols-4 md:gap-4 md:overflow-visible lg:mt-12 lg:gap-6">
        {SITE_PHOTOS.instagram.map((photo, index) => (
          <li
            key={photo.src}
            className={cn(
              'w-[62%] shrink-0 snap-start md:w-auto',
              index % 2 === 1 && 'md:mt-8 lg:mt-10',
            )}
          >
            <a
              href="#"
              aria-label={`${photo.alt} — публикация ${String(index + 1)} в Instagram LIORA`}
              className="group relative block aspect-square overflow-hidden bg-surface-muted"
            >
              <Image
                src={photo.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 270px, (min-width: 768px) 25vw, 62vw"
                className="object-cover transition-transform duration-400 ease-out group-hover:scale-104"
              />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
