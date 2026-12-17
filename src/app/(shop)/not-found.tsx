import type { Metadata } from 'next';

import { NotFoundView } from '@/components/shop/not-found-view';

export const metadata: Metadata = { title: 'Страница не найдена', robots: { index: false } };

/** 404 витрины — внутри шапки и подвала (TECH.md §4.10): неизвестный адрес, товар, категория. */
export default function ShopNotFound() {
  return <NotFoundView />;
}
