import type { Metadata } from 'next';

import { AdminShell } from '@/components/admin/admin-shell';
import { requireAdmin } from '@/server/session';
import { fullName } from '@/shared/utils/full-name';

export const metadata: Metadata = {
  title: { default: 'Админ-панель', template: '%s — админ-панель LIORA' },
  robots: { index: false },
};

/**
 * Админка (TECH.md §4.11, §5.3.6, §9.4): гость — на вход, покупатель — на главную.
 * Каждое действие админки дополнительно проверяет роль на сервере (createAction auth: 'admin').
 */
export default async function AdminLayout({ children }: LayoutProps<'/admin'>) {
  const admin = await requireAdmin();
  return <AdminShell adminName={fullName(admin.firstName, admin.lastName)}>{children}</AdminShell>;
}
