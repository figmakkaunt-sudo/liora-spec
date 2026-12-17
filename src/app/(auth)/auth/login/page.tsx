import type { Metadata } from 'next';
import Link from 'next/link';

import { AuthTitle } from '@/components/auth/auth-title';
import { LoginForm } from '@/components/auth/login-form';
import { redirectIfSignedIn } from '@/server/session';

import { authHref, stringParam } from '../search-params';

export const metadata: Metadata = { title: 'Вход', robots: { index: false } };

export default async function LoginPage({ searchParams }: PageProps<'/auth/login'>) {
  await redirectIfSignedIn();
  const returnTo = stringParam((await searchParams).returnTo);

  return (
    <>
      <AuthTitle title="Вход">
        Личный кабинет, история заказов и избранное на любом устройстве
      </AuthTitle>
      <LoginForm returnTo={returnTo} />
      <p className="mt-8 text-center text-caption text-text-muted">
        Нет аккаунта?{' '}
        <Link
          href={authHref('/auth/register', returnTo)}
          className="text-link underline underline-offset-4 hover:text-text"
        >
          Зарегистрироваться
        </Link>
      </p>
    </>
  );
}
