import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { AuthTitle } from '@/components/auth/auth-title';
import { VerifyForm } from '@/components/auth/verify-form';
import { getServices } from '@/server/container';
import { redirectIfSignedIn } from '@/server/session';

import { authHref, emailParam, stringParam } from '../search-params';

export const metadata: Metadata = { title: 'Подтверждение email', robots: { index: false } };

export default async function VerifyPage({ searchParams }: PageProps<'/auth/verify'>) {
  await redirectIfSignedIn();
  const params = await searchParams;
  const email = emailParam(params.email);
  const returnTo = stringParam(params.returnTo);
  if (!email) redirect(authHref('/auth/register', returnTo));

  return (
    <>
      <AuthTitle title="Подтверждение email">
        Мы отправили 6-значный код на <span className="text-text">{email}</span>. Он действует 10
        минут.
      </AuthTitle>
      <VerifyForm
        email={email}
        returnTo={returnTo}
        cooldownSeconds={getServices().auth.registrationCooldownSeconds(email)}
      />
      <p className="mt-8 text-center text-caption text-text-muted">
        Ошиблись в адресе?{' '}
        <Link
          href={authHref('/auth/register', returnTo)}
          className="text-link underline underline-offset-4 hover:text-text"
        >
          Зарегистрироваться заново
        </Link>
      </p>
    </>
  );
}
