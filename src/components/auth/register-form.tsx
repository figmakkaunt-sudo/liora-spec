'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useId, useTransition } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { OvalButton } from '@/components/common/oval-button';
import { FieldMessage, FormError, TextField } from '@/components/common/text-field';
import { Checkbox } from '@/components/ui/checkbox';
import { applyActionError } from '@/lib/action-form';
import { registerAction } from '@/server/actions/auth.actions';
import { PASSWORD_MIN_LENGTH } from '@/shared/constants/auth';
import { PRIVACY_LINK } from '@/shared/constants/navigation';
import { registerSchema } from '@/shared/schemas/auth';

const FIELDS = ['firstName', 'email', 'password', 'passwordConfirm', 'consent'] as const;

/** Регистрация (TECH.md §4.8.1): имя, email, пароль дважды, согласие с политикой. */
export function RegisterForm({ returnTo }: { returnTo?: string | undefined }) {
  const [pending, startTransition] = useTransition();
  const consentId = useId();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: '', email: '', password: '', passwordConfirm: '', consent: false },
  });

  const submit = handleSubmit((values) => {
    startTransition(async () => {
      const result = await registerAction({ ...values, returnTo });
      if (!result.ok) applyActionError(result.error, setError, FIELDS);
    });
  });

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void submit(event);
      }}
      className="flex flex-col gap-5"
    >
      <FormError message={errors.root?.message} />
      <TextField
        label="Имя"
        autoComplete="given-name"
        error={errors.firstName?.message}
        {...register('firstName')}
      />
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
        autoComplete="new-password"
        hint={`Не короче ${String(PASSWORD_MIN_LENGTH)} символов, буквы и цифры`}
        error={errors.password?.message}
        {...register('password')}
      />
      <TextField
        label="Повторите пароль"
        type="password"
        autoComplete="new-password"
        error={errors.passwordConfirm?.message}
        {...register('passwordConfirm')}
      />

      <Controller
        control={control}
        name="consent"
        render={({ field }) => (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-start gap-3">
              <Checkbox
                id={consentId}
                ref={field.ref}
                checked={field.value}
                onCheckedChange={(checked) => {
                  field.onChange(checked === true);
                }}
                onBlur={field.onBlur}
                aria-invalid={errors.consent ? true : undefined}
                aria-describedby={errors.consent ? `${consentId}-message` : undefined}
                className="mt-0.5 rounded-field border-text-muted"
              />
              <label htmlFor={consentId} className="text-caption leading-relaxed">
                Я соглашаюсь с{' '}
                <Link href={PRIVACY_LINK.href} className="text-link underline underline-offset-2">
                  политикой конфиденциальности
                </Link>
              </label>
            </div>
            <FieldMessage id={`${consentId}-message`} error={errors.consent?.message} />
          </div>
        )}
      />

      <OvalButton type="submit" disabled={pending} className="mt-2 self-center">
        {pending ? 'Отправляем…' : 'Зарегистрироваться'}
      </OvalButton>
    </form>
  );
}
