import type { Metadata } from 'next';
import Link from 'next/link';

import { AuthTitle } from '@/components/auth/auth-title';
import { ForgotPasswordForm } from '@/components/auth/password-reset-forms';
import { redirectIfSignedIn } from '@/server/session';

import { authHref, emailParam, stringParam } from '../search-params';

export const metadata: Metadata = { title: 'Восстановление пароля', robots: { index: false } };

export default async function ForgotPasswordPage({ searchParams }: PageProps<'/auth/forgot'>) {
  await redirectIfSignedIn();
  const params = await searchParams;
  const returnTo = stringParam(params.returnTo);

  return (
    <>
      <AuthTitle title="Восстановление пароля">
        Укажите email аккаунта — пришлём код для смены пароля
      </AuthTitle>
      <ForgotPasswordForm email={emailParam(params.email) ?? ''} returnTo={returnTo} />
      <p className="mt-8 text-center text-caption text-text-muted">
        Вспомнили пароль?{' '}
        <Link
          href={authHref('/auth/login', returnTo)}
          className="text-link underline underline-offset-4 hover:text-text"
        >
          Войти
        </Link>
      </p>
    </>
  );
}
