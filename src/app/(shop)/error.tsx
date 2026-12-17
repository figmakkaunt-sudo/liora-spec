'use client';

import Link from 'next/link';

import { OvalButton } from '@/components/common/oval-button';
import { ScriptHeading } from '@/components/common/script-heading';
import { STORE } from '@/shared/constants/store';

/**
 * Ошибка на странице витрины (TECH.md §4.10, §9.12): без технических деталей — их видно только
 * в серверном логе; «Попробовать снова» перерисовывает сегмент.
 */
export default function ShopError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container-shop flex flex-col items-center py-section text-center lg:py-section-lg">
      <ScriptHeading as="h1">Что-то пошло не так</ScriptHeading>
      <p className="mt-4 max-w-md text-text-muted">
        Страница не загрузилась. Попробуйте ещё раз через минуту — а если ошибка повторится,
        позвоните нам: {STORE.phone}.
      </p>
      <OvalButton onClick={reset} className="mt-10">
        Попробовать снова
      </OvalButton>
      <Link href="/" className="mt-6 text-link hover:underline">
        На главную
      </Link>
    </div>
  );
}
