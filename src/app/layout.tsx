import type { Metadata } from 'next';
import { Cormorant_Garamond, Jost, Marck_Script } from 'next/font/google';

import { LazyToaster } from '@/components/common/lazy-toaster';
import { cn } from '@/lib/utils';
import { getEnv } from '@/server/config/env';
import { DEFAULT_OG_IMAGE } from '@/shared/constants/site-photos';

import './globals.css';

// Переменные шрифтов подключаются к токенам --font-* в globals.css. Предзагружается только Jost —
// основной текст (Lighthouse §11.2.9: каждый лишний файл на медленной сети отодвигает LCP)
const jost = Jost({
  subsets: ['latin', 'cyrillic'],
  weight: ['300', '400', '500'],
  variable: '--font-jost',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
  // заголовки дорисуются через swap; на медленной сети предзагрузка 4 файлов тормозила LCP
  preload: false,
});

const marckScript = Marck_Script({
  subsets: ['latin', 'cyrillic'],
  weight: '400',
  variable: '--font-marck-script',
  display: 'swap',
  // только первые буквы заголовков — не нужна до первой отрисовки
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(getEnv().APP_URL),
  title: { default: 'LIORA — ювелирные украшения', template: '%s — LIORA' },
  description: 'Ювелирные украшения, которые подчёркивают твою естественную красоту',
  // главная и страницы без pageMetadata; остальные получают картинку из pageMetadata
  openGraph: { siteName: 'LIORA', locale: 'ru_RU', type: 'website', images: [DEFAULT_OG_IMAGE] },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ru" className={cn(jost.variable, cormorant.variable, marckScript.variable)}>
      <body>
        {children}
        {/* сверху: снизу тосты закрывали бы кнопки мини-корзины; sonner грузится отдельным чанком */}
        <LazyToaster position="top-center" />
      </body>
    </html>
  );
}
