import type { ReactNode } from 'react';

import { Breadcrumbs } from '@/components/common/breadcrumbs';
import { ScriptHeading } from '@/components/common/script-heading';
import { cn } from '@/lib/utils';

type Crumb = { label: string; href?: string };

type ContentPageProps = {
  title: string;
  lead?: ReactNode;
  /** Крошки между «Главная» и текущей страницей */
  crumbs?: readonly Crumb[];
  className?: string;
  children: ReactNode;
};

/** Каркас контентной страницы витрины (TECH.md §4.10): крошки, каллиграфический заголовок, вводный абзац. */
export function ContentPage({ title, lead, crumbs = [], className, children }: ContentPageProps) {
  return (
    <div className={cn('container-shop pt-4 lg:pt-6', className)}>
      <Breadcrumbs items={[{ label: 'Главная', href: '/' }, ...crumbs, { label: title }]} />
      <header className="mt-6 flex flex-col gap-4 lg:mt-10 lg:gap-5">
        <ScriptHeading as="h1">{title}</ScriptHeading>
        {lead && <p className="max-w-2xl text-text-muted">{lead}</p>}
      </header>
      <div className="mt-8 lg:mt-12">{children}</div>
    </div>
  );
}
