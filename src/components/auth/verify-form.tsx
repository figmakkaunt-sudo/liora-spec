'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useTransition } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from '@/lib/toast';

import { CodeInput } from '@/components/auth/code-input';
import { ResendCode } from '@/components/auth/resend-code';
import { OvalButton } from '@/components/common/oval-button';
import { FieldMessage, FormError } from '@/components/common/text-field';
import { applyActionError } from '@/lib/action-form';
import { resendCodeAction, verifyEmailAction } from '@/server/actions/auth.actions';
import { VERIFICATION_CODE_LENGTH } from '@/shared/constants/auth';
import { verifyEmailSchema } from '@/shared/schemas/auth';
import { favoritesActions } from '@/stores/favorites.store';

type VerifyFormProps = {
  email: string;
  returnTo?: string | undefined;
  /** Секунд до повторной отправки — с сервера */
  cooldownSeconds: number;
};

/** Подтверждение email кодом (TECH.md §4.8.2); после успеха — вход и переход в ЛК. */
export function VerifyForm({ email, returnTo, cooldownSeconds }: VerifyFormProps) {
  const [pending, startTransition] = useTransition();
  const labelId = useId();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: { email, code: '' },
  });

  const submit = handleSubmit((values) => {
    startTransition(async () => {
      const result = await verifyEmailAction({
        ...values,
        guestFavoriteIds: favoritesActions.guestIds(),
        returnTo,
      });
      if (!result.ok) applyActionError(result.error, setError, ['code']);
    });
  });

  const resend = async (): Promise<number | null> => {
    const result = await resendCodeAction({ email });
    if (!result.ok) {
      setError('root', { message: result.error.message });
      return null;
    }
    toast.success('Новый код отправлен', { description: email });
    return result.data.cooldownSeconds;
  };

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void submit(event);
      }}
      className="flex flex-col gap-6"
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
              onChange={(value) => {
                field.onChange(value);
                // все цифры введены или вставлены — проверяем сразу
                if (value.length === VERIFICATION_CODE_LENGTH && !pending) void submit();
              }}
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

      <OvalButton type="submit" disabled={pending} className="self-center">
        {pending ? 'Проверяем…' : 'Подтвердить'}
      </OvalButton>
      <ResendCode initialSeconds={cooldownSeconds} onResend={resend} />
    </form>
  );
}
