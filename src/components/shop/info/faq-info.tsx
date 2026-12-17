import Link from 'next/link';
import type { ReactNode } from 'react';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { formatPrice } from '@/lib/format-price';
import { ACCOUNT_ORDERS_PATH, CATALOG_PATH, infoPath } from '@/shared/constants/navigation';
import { DELIVERY_TARIFFS, FREE_DELIVERY_THRESHOLD } from '@/shared/constants/orders';
import { CARE_INSTRUCTIONS, PACKAGING_INFO } from '@/shared/constants/product-info';
import { STORE } from '@/shared/constants/store';

type FaqItem = { id: string; question: string; answer: ReactNode };

/** Самая дешёвая платная доставка — «от 300 ₽» */
const MIN_PAID_TARIFF = Math.min(...Object.values(DELIVERY_TARIFFS).filter((cost) => cost > 0));

const FAQ: readonly FaqItem[] = [
  {
    id: 'size',
    question: 'Как узнать размер кольца?',
    answer: (
      <p>
        Российский размер — это внутренний диаметр кольца в миллиметрах. Его легко измерить по
        кольцу, которое вам подходит, или нитью — пошагово рассказали на странице{' '}
        <Link href={infoPath('sizes')}>«Размеры»</Link>. А в бутике размер измерят кольцомером.
      </p>
    ),
  },
  {
    id: 'materials',
    question: 'Из чего сделаны украшения?',
    answer: (
      <p>
        Из золота 585 и 750 пробы (жёлтого, белого и розового), серебра 925 пробы и платины 950
        пробы. Вставки — натуральные камни и фианиты, это всегда указано в характеристиках товара.
        На каждом изделии стоит проба, к нему прилагаются бирка и сертификат.
      </p>
    ),
  },
  {
    id: 'delivery',
    question: 'Сколько идёт доставка и сколько она стоит?',
    answer: (
      <p>
        По Москве курьер привезёт заказ на следующий день, в другие города — 2–5 рабочих дней. От{' '}
        {formatPrice(FREE_DELIVERY_THRESHOLD)} доставка бесплатна, иначе — от{' '}
        {formatPrice(MIN_PAID_TARIFF)}. Все способы и сроки — на странице{' '}
        <Link href={infoPath('delivery')}>«Доставка и возврат»</Link>.
      </p>
    ),
  },
  {
    id: 'fitting',
    question: 'Можно ли примерить украшение до покупки?',
    answer: (
      <p>
        Да, в бутике {STORE.name}: {STORE.addressLines.join(', ')},{' '}
        {STORE.schedule.days.toLowerCase()} {STORE.schedule.hours}. Позвоните по телефону{' '}
        {STORE.phone} — отложим украшение до двух дней.
      </p>
    ),
  },
  {
    id: 'return',
    question: 'Можно ли вернуть или обменять украшение?',
    answer: (
      <p>
        Да, в течение 7 дней после получения, если изделие не носили и сохранены бирка и пломба. Как
        это сделать — в разделе <Link href={infoPath('delivery')}>«Доставка и возврат»</Link>.
      </p>
    ),
  },
  {
    id: 'payment',
    question: 'Как можно оплатить заказ?',
    answer: (
      <p>
        Наличными или картой при получении, онлайн на сайте, в рассрочку или частями — подробнее на
        странице <Link href={infoPath('payment')}>«Оплата»</Link>.
      </p>
    ),
  },
  {
    id: 'track',
    question: 'Где посмотреть статус заказа?',
    answer: (
      <p>
        О каждой смене статуса мы пишем на email из заказа. Зарегистрированным покупателям история
        заказа доступна в разделе <Link href={ACCOUNT_ORDERS_PATH}>«Мои заказы»</Link>. Если что-то
        непонятно — позвоните и назовите номер заказа.
      </p>
    ),
  },
  {
    id: 'care',
    question: 'Как ухаживать за украшениями?',
    answer: (
      <ul>
        {CARE_INSTRUCTIONS.map((line) => (
          <li key={line}>{line.charAt(0).toUpperCase() + line.slice(1)}</li>
        ))}
      </ul>
    ),
  },
  {
    id: 'warranty',
    question: 'Есть ли гарантия?',
    answer: (
      <p>
        Да, 12 месяцев на производственные дефекты: крепление камней, замки, пайку. Подробности — на
        странице <Link href={infoPath('warranty')}>«Гарантия»</Link>.
      </p>
    ),
  },
  {
    id: 'gift',
    question: 'Как оформить заказ в подарок?',
    answer: (
      <p>
        Укажите в заказе получателя и его телефон. {PACKAGING_INFO.join(' ')} Если сомневаетесь с
        выбором, в <Link href={CATALOG_PATH}>каталоге</Link> есть подарочные сертификаты.
      </p>
    ),
  },
];

/** Первый ответ открыт сразу — видно, что вопросы раскрываются */
const FIRST_OPEN = 'size';

/** Частые вопросы (TECH.md §4.10): аккордеон, открыть можно несколько ответов сразу. */
export function FaqInfo() {
  return (
    <>
      {/* вопросы — h3 аккордеона: без h2 между ними и h1 страницы нарушался бы порядок заголовков */}
      <h2 className="sr-only">Вопросы и ответы</h2>
      <Accordion
        type="multiple"
        defaultValue={[FIRST_OPEN]}
        className="max-w-[46rem] border-t border-border-subtle"
      >
        {FAQ.map((item) => (
          <AccordionItem key={item.id} value={item.id} className="border-border-subtle">
            <AccordionTrigger className="py-5 text-body font-normal hover:no-underline lg:text-body-lg">
              {item.question}
            </AccordionTrigger>
            <AccordionContent>
              <div className="prose-liora pb-5 text-body lg:text-body-lg">{item.answer}</div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </>
  );
}
