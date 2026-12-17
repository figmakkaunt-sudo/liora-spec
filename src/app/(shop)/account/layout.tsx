import type { Metadata } from 'next';

import { AccountNav } from '@/components/account/account-nav';
import { ScriptHeading } from '@/components/common/script-heading';
import { requireUser } from '@/server/session';

export const metadata: Metadata = {
  title: { default: 'Личный кабинет', template: '%s — личный кабинет LIORA' },
  robots: { index: false },
};

/** ЛК (TECH.md §4.9): только для авторизованных — гость уходит на вход с returnTo. */
export default async function AccountLayout({ children }: LayoutProps<'/account'>) {
  const user = await requireUser();

  return (
    <div className="container-shop pt-6 pb-section lg:pt-10 lg:pb-section-lg">
      <ScriptHeading as="h1">Личный кабинет</ScriptHeading>
      <p className="mt-2 text-text-muted">
        {user.firstName}, {user.email}
      </p>
      <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14">
        <AccountNav />
        <div>{children}</div>
      </div>
    </div>
  );
}
