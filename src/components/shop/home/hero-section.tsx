import { ArchImage } from '@/components/common/arch-image';
import { OvalButton } from '@/components/common/oval-button';
import { HERO } from '@/shared/constants/content';
import { SITE_PHOTOS } from '@/shared/constants/site-photos';

/**
 * Hero (TECH.md §4.2.1): «Подчеркни свою уникальность», подзаголовок, «Каталог»;
 * справа (mobile — под заголовком) большая арка и малое фото с наложением.
 */
export function HeroSection() {
  return (
    <section className="container-shop grid gap-8 pt-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-10 lg:pt-12">
      <h1 className="font-display text-hero font-normal lg:col-start-1 lg:row-start-1 lg:self-end lg:text-hero-lg">
        <span className="sr-only">Подчеркни свою уникальность</span>
        <span aria-hidden="true" className="flex flex-col">
          <span>
            <span className="font-script text-initial-hero">П</span>одчеркни
          </span>
          <span className="flex items-center gap-4 pl-[1.4em]">
            <span className="font-script text-[0.6em] leading-none">свою</span>
            <span className="h-px flex-1 bg-border" />
          </span>
          <span className="pl-[0.5em]">уникальность</span>
        </span>
      </h1>

      <div className="relative mx-auto w-full max-w-md pb-10 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-none lg:pr-8">
        <ArchImage
          src={SITE_PHOTOS.heroMain.src}
          alt={SITE_PHOTOS.heroMain.alt}
          sizes="(min-width: 1024px) 440px, 80vw"
          preload
          placeholderTone="rose"
          className="aspect-4/5 w-[78%]"
        />
        <ArchImage
          src={SITE_PHOTOS.heroHands.src}
          alt={SITE_PHOTOS.heroHands.alt}
          sizes="(min-width: 1024px) 240px, 40vw"
          outline="left"
          placeholderTone="muted"
          placeholderMonogram={false}
          className="absolute right-0 bottom-0 aspect-3/4 w-[42%] rounded-t-full ring-8 ring-bg lg:right-8"
        />
      </div>

      <div className="flex flex-col gap-8 lg:col-start-1 lg:row-start-2 lg:gap-12">
        <p className="max-w-sm text-text-muted">{HERO.subtitle}</p>
        <OvalButton href="/catalog">Каталог</OvalButton>
      </div>
    </section>
  );
}
