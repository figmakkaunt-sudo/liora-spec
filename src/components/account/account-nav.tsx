'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { LogoutButton } from '@/components/account/logout-button';
import { cn } from '@/lib/utils';
import { ACCOUNT_NAV } from '@/shared/constants/navigation';

const ITEM_CLASSES =
  'shrink-0 border-b border-transparent py-2 whitespace-nowrap transition-colors hover:text-link focus-visible:outline-2 focus-visible:outline-ring lg:border-b-0 lg:border-l lg:py-1.5 lg:pl-4';

/** Разделы ЛК (TECH.md §4.9): на mobile — строка вкладок, на desktop — колонка слева. */
export function AccountNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Разделы личного кабинета">
      <ul className="-mx-4 scrollbar-none flex gap-6 overflow-x-auto border-b border-border-subtle px-4 lg:mx-0 lg:flex-col lg:gap-2 lg:overflow-visible lg:border-b-0 lg:px-0">
        {ACCOUNT_NAV.map((item) => {
          const active = pathname === item.href;
          return (
            <li key={item.href} className="flex">
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(ITEM_CLASSES, active && 'border-accent-strong font-normal text-text')}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
        <li className="flex">
          <LogoutButton className={cn(ITEM_CLASSES, 'text-text-muted disabled:opacity-50')} />
        </li>
      </ul>
    </nav>
  );
}
