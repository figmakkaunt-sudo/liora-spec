import { notFound } from 'next/navigation';

import { loadProductPage } from './load-product';

/**
 * Проверка существования товара — до границы Suspense из loading.tsx: notFound() здесь
 * отдаёт настоящий статус 404, а из стримящейся страницы — только 200 с экраном «не найдено».
 */
export default async function ProductLayout({ children, params }: LayoutProps<'/product/[slug]'>) {
  if (!loadProductPage((await params).slug)) notFound();
  return children;
}
