import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type AdminCardProps = {
  title: string;
  description?: string;
  /** Справа от заголовка: ссылка, счётчик */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** Карточка-раздел админки: формы товара, страницы заказа и пользователя. */
export function AdminCard({ title, description, aside, className, children }: AdminCardProps) {
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-lg border border-border-subtle bg-bg p-5',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-medium">{title}</h2>
          {description && <p className="text-xs text-text-muted">{description}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}
