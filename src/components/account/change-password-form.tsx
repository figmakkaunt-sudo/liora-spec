'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from '@/lib/toast';

import { OvalButton } from '@/components/common/oval-button';
import { FormError, TextField } from '@/components/common/text-field';
import { applyActionError } from '@/lib/action-form';
import { changePasswordAction } from '@/server/actions/account.actions';
import { PASSWORD_MIN_LENGTH } from '@/shared/constants/auth';
import { changePasswordSchema } from '@/shared/schemas/account';

const EMPTY = { currentPassword: '', password: '', passwordConfirm: '' };

/** Смена пароля в ЛК (TECH.md §4.9): на других устройствах сессии завершаются. */
export function ChangePasswordForm() {
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(changePasswordSchema), defaultValues: EMPTY });

  const submit = handleSubmit((values) => {
    startTransition(async () => {
      const result = await changePasswordAction(values);
      if (!result.ok) {
        applyActionError(result.error, setError, [
          'currentPassword',
          'password',
          'passwordConfirm',
        ]);
        return;
      }
      reset(EMPTY);
      toast.success('Пароль изменён', {
        description: 'На других устройствах нужно будет войти заново',
      });
    });
  });

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void submit(event);
      }}
      className="flex max-w-lg flex-col gap-5"
    >
      <FormError message={errors.root?.message} />
      <TextField
        label="Текущий пароль"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register('currentPassword')}
      />
      <TextField
        label="Новый пароль"
        type="password"
        autoComplete="new-password"
        hint={`Не короче ${String(PASSWORD_MIN_LENGTH)} символов, буквы и цифры`}
        error={errors.password?.message}
        {...register('password')}
      />
      <TextField
        label="Повторите новый пароль"
        type="password"
        autoComplete="new-password"
        error={errors.passwordConfirm?.message}
        {...register('passwordConfirm')}
      />
      <OvalButton type="submit" disabled={pending} className="mt-2 self-start">
        {pending ? 'Сохраняем…' : 'Сменить пароль'}
      </OvalButton>
    </form>
  );
}
