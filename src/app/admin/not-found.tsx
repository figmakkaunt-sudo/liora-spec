import { SearchX } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { ADMIN_HOME_PATH } from '@/shared/constants/navigation';

export const metadata: Metadata = { title: 'Не найдено' };

/** 404 админки — внутри её каркаса: несуществующий заказ, товар, пользователь или адрес. */
export default function AdminNotFound() {
  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border border-border-subtle bg-bg px-6 py-16 text-center">
      <SearchX size={32} strokeWidth={1.25} aria-hidden="true" className="text-text-muted" />
      <h1 className="text-xl font-medium">Ничего не найдено</h1>
      <p className="max-w-sm text-sm text-text-muted">
        Такой страницы или записи нет — возможно, её удалили или в адресе опечатка.
      </p>
      <Button asChild variant="outline">
        <Link href={ADMIN_HOME_PATH}>К обзору</Link>
      </Button>
    </div>
  );
}
