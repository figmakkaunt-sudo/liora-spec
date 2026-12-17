import Image from 'next/image';

import { ArchImage } from '@/components/common/arch-image';
import { OvalButton } from '@/components/common/oval-button';
import { RotatingBadge } from '@/components/common/rotating-badge';
import { ScriptHeading } from '@/components/common/script-heading';
import { ContentPage } from '@/components/shop/content/content-page';
import { pageMetadata } from '@/lib/page-metadata';
import { pluralize } from '@/lib/pluralize';
import { getServices } from '@/server/container';
import { ABOUT_PARAGRAPHS } from '@/shared/constants/content';
import { ABOUT_PATH, CATALOG_PATH } from '@/shared/constants/navigation';
import { SITE_PHOTOS } from '@/shared/constants/site-photos';
import { STORE } from '@/shared/constants/store';

export const metadata = pageMetadata({
  title: 'О нас',
  description:
    'LIORA — ювелирная мастерская и бутик в Москве с 2019 года: история основательницы, материалы и как рождается каждое украшение.',
  path: ABOUT_PATH,
});

const COLLECTION_FORMS = ['коллекция', 'коллекции', 'коллекций'] as const;

const STORY = [
  ...ABOUT_PARAGRAPHS,
  'Всё началось с маленькой студии на Пятницкой: первые кольца я делала для подруг, а через год у мастерской появились свои коллекции и постоянные покупательницы.',
  'Сегодня в команде LIORA ювелиры, закрепщики и огранщики, но принцип прежний: украшение должно быть удобным каждый день и красивым через много лет.',
] as const;

const VALUES = [
  {
    title: 'Ручная работа',
    text: 'Каждое изделие собирают, закрепляют и полируют вручную в нашей мастерской — небольшими партиями.',
  },
  {
    title: 'Честные материалы',
    text: 'Золото 585 и 750 пробы, серебро 925, платина 950, натуральные камни и фианиты. Проба — на каждом изделии.',
  },
  {
    title: 'На каждый день',
    text: 'Лаконичные формы, гладкие края и надёжные замки: украшение не цепляется за одежду и не мешает.',
  },
  {
    title: 'Забота после покупки',
    text: 'Гарантия 12 месяцев, бесплатная чистка и проверка камней в бутике, помощь с размером.',
  },
] as const;

const STEPS = [
  { title: 'Эскиз', text: 'Рисуем украшение и продумываем, как оно будет сидеть на руке.' },
  { title: 'Модель', text: 'Вырезаем восковую модель или печатаем её на 3D-принтере.' },
  { title: 'Литьё', text: 'Отливаем изделие из металла нужной пробы.' },
  { title: 'Закрепка', text: 'Мастер вручную закрепляет камни и проверяет каждый каст.' },
  { title: 'Полировка', text: 'Доводим поверхность до зеркального блеска или матовой текстуры.' },
  { title: 'Контроль', text: 'Проверяем замки, пробу и крепления, упаковываем в шкатулку.' },
] as const;

/** О нас (TECH.md §4.10): расширенная версия блока «О LIORA» с главной. */
export default function AboutPage() {
  const collections = getServices().collections.listCards().length;
  const facts = [
    { value: String(STORE.foundedYear), label: 'год основания мастерской' },
    { value: String(collections), label: `${pluralize(collections, COLLECTION_FORMS)} украшений` },
    { value: '12', label: 'месяцев гарантии на каждое изделие' },
    { value: '585–950', label: 'пробы золота, серебра и платины' },
  ];

  return (
    <ContentPage
      title="О LIORA"
      lead="Ювелирная мастерская и бутик в Москве. С 2019 года мы создаём украшения, которые хочется носить каждый день."
    >
      <section
        aria-label="История основательницы"
        className="grid items-center gap-10 lg:grid-cols-[2fr_3fr] lg:gap-20"
      >
        <div className="relative mx-auto w-[85%] max-w-sm lg:mx-0 lg:w-full">
          <ArchImage
            src={SITE_PHOTOS.founder.src}
            alt={SITE_PHOTOS.founder.alt}
            sizes="(min-width: 1024px) 440px, 85vw"
            placeholderTone="muted"
            className="aspect-3/4 w-full"
          />
          <RotatingBadge
            id="about-badge-path"
            className="absolute -bottom-10 -left-8 lg:-left-12"
          />
        </div>
        <div className="flex flex-col gap-4 lg:pt-6">
          {STORY.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p className="mt-2 font-display text-price italic lg:text-price-lg">
            Алина Лиорова, основательница {STORE.name}
          </p>
        </div>
      </section>

      <dl className="mt-section grid grid-cols-2 gap-x-6 gap-y-8 border-y border-border py-10 lg:mt-section-lg lg:grid-cols-4">
        {facts.map((fact) => (
          <div key={fact.label} className="flex flex-col gap-1">
            <dt className="order-2 text-caption text-text-muted">{fact.label}</dt>
            <dd className="order-1 font-display text-title lg:text-title-lg">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="about-values" className="mt-section lg:mt-section-lg">
        <ScriptHeading id="about-values">Во что мы верим</ScriptHeading>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4">
          {VALUES.map((value) => (
            <li key={value.title} className="flex flex-col gap-2 border-t border-accent pt-5">
              <h3 className="font-display text-price font-medium lg:text-price-lg">
                {value.title}
              </h3>
              <p className="text-text-muted">{value.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="about-process" className="mt-section lg:mt-section-lg">
        <ScriptHeading id="about-process">Как рождается украшение</ScriptHeading>
        <ol className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span
                aria-hidden="true"
                className="font-display text-title leading-none text-link lg:text-title-lg"
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-medium">{step.title}</h3>
                <p className="text-text-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="about-boutique"
        className="mt-section grid items-center gap-8 lg:mt-section-lg lg:grid-cols-2 lg:gap-16"
      >
        <div className="relative aspect-16/10 overflow-hidden rounded-tl-card-arch bg-surface-muted lg:order-2">
          <Image
            src={SITE_PHOTOS.boutique.src}
            alt={SITE_PHOTOS.boutique.alt}
            fill
            sizes="(min-width: 1024px) 570px, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col items-start gap-5">
          <ScriptHeading id="about-boutique">Бутик</ScriptHeading>
          <p>
            Приходите примерить украшения и измерить размер: {STORE.addressLines.join(', ')}.
            Работаем {STORE.schedule.days.toLowerCase()}, {STORE.schedule.hours}.
          </p>
          <p>
            <a href={STORE.phoneHref} className="hover:text-link">
              {STORE.phone}
            </a>
            {' · '}
            <a href={`mailto:${STORE.email}`} className="hover:text-link">
              {STORE.email}
            </a>
          </p>
          <OvalButton href={CATALOG_PATH} className="mt-2">
            В каталог
          </OvalButton>
        </div>
      </section>
    </ContentPage>
  );
}
