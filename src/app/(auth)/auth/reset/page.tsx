import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { AuthTitle } from '@/components/auth/auth-title';
import { ResetPasswordForm } from '@/components/auth/password-reset-forms';
import { redirectIfSignedIn } from '@/server/session';
import { RESEND_COOLDOWN_SECONDS } from '@/shared/constants/auth';

import { authHref, emailParam, stringParam } from '../search-params';

export const metadata: Metadata = { title: 'Новый пароль', robots: { index: false } };

export default async function ResetPasswordPage({ searchParams }: PageProps<'/auth/reset'>) {
  await redirectIfSignedIn();
  const params = await searchParams;
  const email = emailParam(params.email);
  const returnTo = stringParam(params.returnTo);
  if (!email) redirect(authHref('/auth/forgot', returnTo));

  return (
    <>
      <AuthTitle title="Новый пароль">
        {/* одинаковый текст для любого email — наличие аккаунта не раскрывается (TECH.md §9.13) */}
        Если аккаунт с адресом <span className="text-text">{email}</span> существует, мы отправили
        на него код.
      </AuthTitle>
      <ResetPasswordForm
        email={email}
        returnTo={returnTo}
        // таймер одинаковый для любого email: серверный остаток паузы выдал бы, есть ли аккаунт
        cooldownSeconds={RESEND_COOLDOWN_SECONDS}
      />
    </>
  );
}
