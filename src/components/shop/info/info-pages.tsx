import type { ReactNode } from 'react';

import { DeliveryInfo } from '@/components/shop/info/delivery-info';
import { FaqInfo } from '@/components/shop/info/faq-info';
import { PaymentInfo } from '@/components/shop/info/payment-info';
import { SizesInfo } from '@/components/shop/info/sizes-info';
import { WarrantyInfo } from '@/components/shop/info/warranty-info';
import type { InfoSlug } from '@/shared/constants/navigation';

export type InfoPage = {
  title: string;
  /** meta description и вводный абзац под заголовком */
  description: string;
  content: () => ReactNode;
};

/** Страницы «Поддержки» (TECH.md §4.10): статический TSX, по одной на ссылку подвала. */
export const INFO_PAGE_CONTENT: Readonly<Record<InfoSlug, InfoPage>> = {
  delivery: {
    title: 'Доставка и возврат',
    description:
      'Как LIORA доставляет украшения по России: СДЭК, курьер, «Почта России» и самовывоз, сроки, стоимость и возврат.',
    content: () => <DeliveryInfo />,
  },
  payment: {
    title: 'Оплата',
    description:
      'Способы оплаты украшений LIORA: при получении, онлайн, в рассрочку и частями; чек и подарочные сертификаты.',
    content: () => <PaymentInfo />,
  },
  faq: {
    title: 'Частые вопросы',
    description:
      'Ответы на частые вопросы о размерах, материалах, доставке, оплате, возврате и гарантии LIORA.',
    content: () => <FaqInfo />,
  },
  sizes: {
    title: 'Размеры',
    description:
      'Таблица размеров колец LIORA — диаметр и окружность пальца, как измерить палец дома и подобрать размер браслета.',
    content: () => <SizesInfo />,
  },
  warranty: {
    title: 'Гарантия',
    description:
      'Гарантия LIORA 12 месяцев: что входит, что не является гарантийным случаем и как обратиться.',
    content: () => <WarrantyInfo />,
  },
};
