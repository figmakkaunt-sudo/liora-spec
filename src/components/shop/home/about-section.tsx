import Image from 'next/image';

import { ArchImage } from '@/components/common/arch-image';
import { RotatingBadge } from '@/components/common/rotating-badge';
import { ScriptHeading } from '@/components/common/script-heading';
import { ABOUT_PARAGRAPHS } from '@/shared/constants/content';
import { SITE_PHOTOS } from '@/shared/constants/site-photos';

/**
 * «О LIORA» (TECH.md §4.2.4): текст основательницы, фото с арочной обводкой,
 * вращающийся бейдж «liora 2019 · jewelry ·» и малое фото.
 */
export function AboutSection() {
  return (
    <section
      aria-labelledby="home-about"
      className="container-shop grid gap-8 lg:grid-cols-2 lg:grid-rows-[auto_auto_1fr] lg:gap-x-16 lg:gap-y-10"
    >
      <ScriptHeading id="home-about" className="lg:col-start-1 lg:row-start-1">
        О LIORA
      </ScriptHeading>

      <ArchImage
        src={SITE_PHOTOS.founder.src}
        alt={SITE_PHOTOS.founder.alt}
        sizes="(min-width: 1024px) 460px, 85vw"
        placeholderTone="muted"
        className="mx-auto aspect-3/4 w-[85%] max-w-sm lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:mx-0 lg:ml-auto lg:w-[80%] lg:max-w-none"
      />

      <div className="flex flex-col gap-4 lg:col-start-1 lg:row-start-2 lg:pl-10">
        {ABOUT_PARAGRAPHS.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <div className="relative mt-16 ml-auto w-[80%] md:w-[60%] lg:col-start-1 lg:row-start-3 lg:mt-24 lg:ml-16 lg:w-[72%]">
        <div className="relative aspect-16/10 overflow-hidden rounded-br-card-arch bg-surface-muted">
          <Image
            src={SITE_PHOTOS.aboutStillLife.src}
            alt={SITE_PHOTOS.aboutStillLife.alt}
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 768px) 60vw, 80vw"
            className="object-cover"
          />
        </div>
        <RotatingBadge className="absolute -top-14 -left-10 lg:-top-16 lg:-left-14" />
      </div>
    </section>
  );
}
