'use client';

import { FolderTree, Gem, Layers, LayoutGrid, Package, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';
import { ADMIN_HOME_PATH, ADMIN_NAV } from '@/shared/constants/navigation';

const ICON_PROPS = { size: 16, strokeWidth: 1.5, 'aria-hidden': true } as const;

const ICONS: Readonly<Record<string, ReactNode>> = {
  '/admin/products': <Gem {...ICON_PROPS} />,
  '/admin/categories': <FolderTree {...ICON_PROPS} />,
  '/admin/collections': <Layers {...ICON_PROPS} />,
  '/admin/orders': <Package {...ICON_PROPS} />,
  '/admin/users': <Users {...ICON_PROPS} />,
};

const ITEMS = [{ href: ADMIN_HOME_PATH, label: 'Обзор' }, ...ADMIN_NAV];

function isActive(pathname: string, href: string): boolean {
  return href === ADMIN_HOME_PATH
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

/** Разделы админки (TECH.md §4.11); активный — на подложке акцентного цвета. */
export function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Разделы админки">
      <ul className="flex flex-col gap-0.5">
        {ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors hover:bg-surface-warm focus-visible:outline-2 focus-visible:outline-ring',
                  active ? 'bg-accent-soft font-medium text-text' : 'text-text-muted',
                )}
              >
                {ICONS[item.href] ?? <LayoutGrid {...ICON_PROPS} />}
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
