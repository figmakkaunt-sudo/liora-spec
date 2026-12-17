import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { buildPageHref, getPageItems } from '@/lib/pagination';
import { cn } from '@/lib/utils';

type PaginationProps = {
  page: number;
  totalPages: number;
  pathname: string;
  /** Текущие параметры URL — фильтры и сортировка сохраняются в ссылках */
  searchParams?: Readonly<Record<string, string | string[] | undefined>>;
  className?: string;
};

const ITEM_CLASSES =
  'inline-flex size-9 items-center justify-center rounded-pill transition-colors duration-200 hover:bg-surface-warm focus-visible:outline-2 focus-visible:outline-ring';

/** Нумерованная пагинация «‹ 1 2 3 4 ›» на ссылках — работает без JS и сохраняется в URL. */
export function Pagination({
  page,
  totalPages,
  pathname,
  searchParams = {},
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const hrefFor = (target: number) => buildPageHref(pathname, searchParams, target);

  return (
    <nav aria-label="Страницы" className={cn('flex justify-center', className)}>
      <ul className="flex items-center gap-1">
        <li>
          <StepLink href={page > 1 ? hrefFor(page - 1) : null} label="Предыдущая страница">
            <ChevronLeft size={18} strokeWidth={1.25} aria-hidden="true" />
          </StepLink>
        </li>
        {getPageItems(page, totalPages).map((item) =>
          typeof item === 'number' ? (
            <li key={item}>
              <Link
                href={hrefFor(item)}
                aria-current={item === page ? 'page' : undefined}
                className={cn(
                  ITEM_CLASSES,
                  item === page ? 'font-medium text-text' : 'text-text-muted hover:text-text',
                )}
              >
                {item}
              </Link>
            </li>
          ) : (
            <li key={item} aria-hidden="true" className="px-1 text-text-muted">
              …
            </li>
          ),
        )}
        <li>
          <StepLink href={page < totalPages ? hrefFor(page + 1) : null} label="Следующая страница">
            <ChevronRight size={18} strokeWidth={1.25} aria-hidden="true" />
          </StepLink>
        </li>
      </ul>
    </nav>
  );
}

function StepLink({
  href,
  label,
  children,
}: {
  href: string | null;
  label: string;
  children: ReactNode;
}) {
  if (href === null) {
    return (
      <span aria-hidden="true" className={cn(ITEM_CLASSES, 'pointer-events-none opacity-30')}>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} aria-label={label} className={ITEM_CLASSES}>
      {children}
    </Link>
  );
}
