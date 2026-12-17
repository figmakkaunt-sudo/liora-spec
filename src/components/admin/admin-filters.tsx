import { Search } from 'lucide-react';
import Form from 'next/form';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type AdminFiltersProps = {
  /** Адрес списка: GET-форма ведёт на него с параметрами */
  action: string;
  /** Подпись формы для скринридеров */
  label: string;
  q: string;
  searchLabel: string;
  searchPlaceholder: string;
  /** Выпадающие списки и прочие фильтры */
  children: ReactNode;
};

/**
 * Поиск и фильтры списков админки (товары, заказы, пользователи): GET-форма — параметры в URL,
 * ссылкой можно поделиться; работает и без JS. Новый поиск начинается с первой страницы.
 */
export function AdminFilters({
  action,
  label,
  q,
  searchLabel,
  searchPlaceholder,
  children,
}: AdminFiltersProps) {
  return (
    <Form
      action={action}
      role="search"
      aria-label={label}
      className="mb-4 flex flex-wrap items-end gap-2"
    >
      <div className="relative min-w-56 flex-1">
        <Search
          size={16}
          strokeWidth={1.5}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-text-muted"
        />
        <Input
          type="search"
          name="q"
          defaultValue={q}
          placeholder={searchPlaceholder}
          aria-label={searchLabel}
          className="bg-bg pl-8"
        />
      </div>
      {children}
      <Button type="submit" variant="outline">
        Найти
      </Button>
      <Button asChild variant="ghost">
        <Link href={action}>Сбросить</Link>
      </Button>
    </Form>
  );
}
