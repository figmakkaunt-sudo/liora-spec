import { ExternalLink, LogOut } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { LogoutButton } from '@/components/account/logout-button';
import { AdminMobileNav } from '@/components/admin/admin-mobile-nav';
import { AdminNav } from '@/components/admin/admin-nav';
import { ADMIN_HOME_PATH } from '@/shared/constants/navigation';
import { STORE } from '@/shared/constants/store';

const HEADER_LINK =
  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-text-muted transition-colors hover:bg-surface-warm hover:text-text focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50';

/**
 * Каркас админки (TECH.md §4.11): стандартный вид shadcn с акцентом бренда — боковое меню,
 * шапка с именем администратора, «На сайт» и «Выход». Узкие экраны — меню в выезжающей панели.
 */
export function AdminShell({ adminName, children }: { adminName: string; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-surface-muted/40">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col gap-6 border-r border-border-subtle bg-bg px-4 py-5 lg:flex">
        <Link
          href={ADMIN_HOME_PATH}
          className="flex flex-col px-3 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <span className="text-logo font-light uppercase">{STORE.name}</span>
          <span className="text-caption text-text-muted">Админ-панель</span>
        </Link>
        <AdminNav />
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border-subtle bg-bg/95 px-4 backdrop-blur lg:px-8">
          <div className="flex items-center gap-2">
            <AdminMobileNav />
            <span className="text-sm font-medium lg:hidden">{STORE.name} · админка</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="mr-2 hidden text-sm text-text-muted sm:inline">{adminName}</span>
            <Link href="/" className={HEADER_LINK}>
              <ExternalLink size={14} strokeWidth={1.5} aria-hidden="true" />
              На сайт
            </Link>
            <LogoutButton className={HEADER_LINK}>
              <LogOut size={14} strokeWidth={1.5} aria-hidden="true" />
              Выход
            </LogoutButton>
          </div>
        </header>
        <main id="main" className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
