import type { Metadata } from 'next';
import Link from 'next/link';

import { AuthTitle } from '@/components/auth/auth-title';
import { RegisterForm } from '@/components/auth/register-form';
import { redirectIfSignedIn } from '@/server/session';

import { authHref, stringParam } from '../search-params';

export const metadata: Metadata = { title: 'Регистрация', robots: { index: false } };

export default async function RegisterPage({ searchParams }: PageProps<'/auth/register'>) {
  await redirectIfSignedIn();
  const returnTo = stringParam((await searchParams).returnTo);

  return (
    <>
      <AuthTitle title="Регистрация">Код подтверждения придёт на ваш email</AuthTitle>
      <RegisterForm returnTo={returnTo} />
      <p className="mt-8 text-center text-caption text-text-muted">
        Уже есть аккаунт?{' '}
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
