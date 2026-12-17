import type { Metadata } from 'next';

import { Logo } from '@/components/common/logo';
import { OvalButton } from '@/components/common/oval-button';
import { ScriptHeading } from '@/components/common/script-heading';
import { CATALOG_PATH } from '@/shared/constants/navigation';

export const metadata: Metadata = { title: 'Страница не найдена', robots: { index: false } };

/**
 * Корневая 404 — запасная: адреса витрины и админки ловят свои not-found внутри layout. Сюда
 * попадает только то, что не относится ни к одному разделу; шапки здесь нет.
 */
export default function RootNotFound() {
  return (
    <main className="container-shop flex min-h-dvh flex-col items-center justify-center gap-6 py-section text-center">
      <Logo />
      <ScriptHeading as="h1">Страница не найдена</ScriptHeading>
      <OvalButton href={CATALOG_PATH}>В каталог</OvalButton>
    </main>
  );
}
