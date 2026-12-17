import type { Metadata } from 'next';

import { ChangePasswordForm } from '@/components/account/change-password-form';

export const metadata: Metadata = { title: 'Смена пароля' };

export default function ChangePasswordPage() {
  return (
    <section aria-labelledby="password-title">
      <h2 id="password-title" className="mb-6 font-display text-title lg:text-title-lg">
        Смена пароля
      </h2>
      <ChangePasswordForm />
    </section>
  );
}
