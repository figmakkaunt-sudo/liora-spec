'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';

import { OvalButton } from '@/components/common/oval-button';
import { FormError, TextField } from '@/components/common/text-field';
import { applyActionError } from '@/lib/action-form';
import { continueVerificationAction, loginAction } from '@/server/actions/auth.actions';
import { loginSchema } from '@/shared/schemas/auth';
import { favoritesActions } from '@/stores/favorites.store';

/** Вход (TECH.md §4.8.3). Неподтверждённый email — предложение отправить код. */
export function LoginForm({ returnTo }: { returnTo?: string | undefined }) {
  const [pending, startTransition] = useTransition();
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const submit = handleSubmit((values) => {
    setUnverifiedEmail(null);
    startTransition(async () => {
      const result = await loginAction({
        ...values,
        guestFavoriteIds: favoritesActions.guestIds(),
        returnTo,
      });
      if (!result.ok) applyActionError(result.error, setError, ['email', 'password']);
      else setUnverifiedEmail(result.data.email);
    });
  });

  const sendCode = (email: string) => {
    startTransition(async () => {
      const result = await continueVerificationAction({ email, returnTo });
      if (!result.ok) setError('root', { message: result.error.message });
    });
  };

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void submit(event);
      }}
      className="flex flex-col gap-5"
    >
      <FormError message={errors.root?.message} />
      {unverifiedEmail && (
        <div role="alert" className="flex flex-col gap-3 bg-surface-warm px-4 py-3">
          <p>
            <span className="font-normal">Email не подтверждён.</span> Мы отправим код на{' '}
            {unverifiedEmail} — введите его, чтобы войти.
          </p>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              sendCode(unverifiedEmail);
            }}
            className="self-start py-1 text-link underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
          >
            Отправить код
          </button>
        </div>
      )}
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <TextField
        label="Пароль"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <Link
        href="/auth/forgot"
        className="-mt-2 self-end text-caption text-link underline-offset-4 hover:underline"
      >
        Забыли пароль?
      </Link>
      <OvalButton type="submit" disabled={pending} className="mt-2 self-center">
        {pending ? 'Входим…' : 'Войти'}
      </OvalButton>
    </form>
  );
}
