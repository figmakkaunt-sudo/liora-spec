import type { ReactNode } from 'react';

type AdminPageHeaderProps = {
  title: string;
  description?: ReactNode;
  /** Кнопки справа: «Добавить товар» и т. п. */
  actions?: ReactNode;
};

/** Заголовок страницы админки. */
export function AdminPageHeader({ title, description, actions }: AdminPageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-tight">{title}</h1>
        {description && <p className="text-sm text-text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
