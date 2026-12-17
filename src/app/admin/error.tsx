'use client';

import { TriangleAlert } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { ADMIN_HOME_PATH } from '@/shared/constants/navigation';

/** Ошибка страницы админки (TECH.md §8.4): детали — только в серверном логе. */
export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border border-border-subtle bg-bg px-6 py-16 text-center">
      <TriangleAlert size={32} strokeWidth={1.25} aria-hidden="true" className="text-danger" />
      <h1 className="text-xl font-medium">Не удалось загрузить страницу</h1>
      <p className="max-w-sm text-sm text-text-muted">
        Попробуйте ещё раз. Если ошибка повторяется — подробности в логе сервера.
      </p>
      <div className="flex gap-2">
        <Button type="button" onClick={reset}>
          Попробовать снова
        </Button>
        <Button asChild variant="outline">
          <Link href={ADMIN_HOME_PATH}>К обзору</Link>
        </Button>
      </div>
    </div>
  );
}
