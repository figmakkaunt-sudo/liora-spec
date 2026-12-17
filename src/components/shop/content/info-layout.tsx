import Link from 'next/link';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';
import { INFO_PAGES, infoPath, PRIVACY_LINK, type InfoSlug } from '@/shared/constants/navigation';

const LINKS = [
  ...INFO_PAGES.map((page) => ({ key: page.slug, href: infoPath(page.slug), label: page.label })),
  { key: 'privacy', href: PRIVACY_LINK.href, label: 'Конфиденциальность' },
] as const;

/**
 * Раздел «Покупателям»: меню страниц /info/* и политики слева (desktop) или строкой ссылок
 * над текстом (mobile); текущая страница — aria-current.
 */
export function InfoLayout({
  current,
  children,
}: {
  current: InfoSlug | 'privacy';
  children: ReactNode;
}) {
  return (
    <div className="grid gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16">
      <nav aria-label="Покупателям" className="lg:sticky lg:top-28 lg:self-start">
        <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
          {LINKS.map((link) => {
            const active = link.key === current;
            return (
              <li key={link.key}>
                <Link
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex rounded-pill border px-3.5 py-1.5 text-caption transition-colors duration-200 lg:flex lg:rounded-none lg:border-0 lg:border-l lg:px-4 lg:py-2 lg:text-body-lg',
                    active
                      ? 'border-accent bg-accent-soft text-text lg:border-link lg:bg-transparent lg:font-normal'
                      : 'border-border text-text-muted hover:text-link lg:border-border-subtle',
                  )}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
