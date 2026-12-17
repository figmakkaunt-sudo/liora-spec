'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useTransition } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from '@/lib/toast';

import { CodeInput } from '@/components/auth/code-input';
import { ResendCode } from '@/components/auth/resend-code';
import { OvalButton } from '@/components/common/oval-button';
import { FieldMessage, FormError, TextField } from '@/components/common/text-field';
import { applyActionError } from '@/lib/action-form';
import {
  forgotPasswordAction,
  resendResetCodeAction,
  resetPasswordAction,
} from '@/server/actions/auth.actions';
import { PASSWORD_MIN_LENGTH } from '@/shared/constants/auth';
import { forgotPasswordSchema, resetPasswordSchema } from '@/shared/schemas/auth';
import { favoritesActions } from '@/stores/favorites.store';

type ReturnToProps = { returnTo?: string | undefined };

/** Шаг 1 восстановления (TECH.md §4.8.4): email → код на почту. */
export function ForgotPasswordForm({ email, returnTo }: ReturnToProps & { email: string }) {
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email } });

  const submit = handleSubmit((values) => {
    startTransition(async () => {
      const result = await forgotPasswordAction({ ...values, returnTo });
      if (!result.ok) applyActionError(result.error, setError, ['email']);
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
        label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <OvalButton type="submit" disabled={pending} className="mt-2 self-center">
        {pending ? 'Отправляем…' : 'Получить код'}
      </OvalButton>
    </form>
  );
}

type ResetPasswordFormProps = ReturnToProps & { email: string; cooldownSeconds: number };

/** Шаг 2: код из письма и новый пароль; прочие сессии завершаются. */
export function ResetPasswordForm({ email, returnTo, cooldownSeconds }: ResetPasswordFormProps) {
  const [pending, startTransition] = useTransition();
  const labelId = useId();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email, code: '', password: '', passwordConfirm: '' },
  });

  const submit = handleSubmit((values) => {
    startTransition(async () => {
      const result = await resetPasswordAction({
        ...values,
        guestFavoriteIds: favoritesActions.guestIds(),
        returnTo,
      });
      if (!result.ok) {
        applyActionError(result.error, setError, ['code', 'password', 'passwordConfirm']);
      }
    });
  });

  const resend = async (): Promise<number | null> => {
    const result = await resendResetCodeAction({ email });
    if (!result.ok) {
      setError('root', { message: result.error.message });
      return null;
    }
    toast.success('Если аккаунт существует, мы отправили новый код', { description: email });
    return result.data.cooldownSeconds;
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
      <div className="flex flex-col gap-3">
        <p id={labelId} className="text-center text-caption">
          Код из письма
        </p>
        <Controller
          control={control}
          name="code"
          render={({ field }) => (
            <CodeInput
              value={field.value}
              onChange={field.onChange}
              invalid={Boolean(errors.code)}
              disabled={pending}
              labelledBy={labelId}
              describedBy={errors.code ? `${labelId}-message` : undefined}
              autoFocus
            />
          )}
        />
        <div className="text-center">
          <FieldMessage id={`${labelId}-message`} error={errors.code?.message} />
        </div>
      </div>
      <TextField
        label="Новый пароль"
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
      <OvalButton type="submit" disabled={pending} className="mt-2 self-center">
        {pending ? 'Сохраняем…' : 'Сохранить пароль'}
      </OvalButton>
      <ResendCode initialSeconds={cooldownSeconds} onResend={resend} />
    </form>
  );
}
