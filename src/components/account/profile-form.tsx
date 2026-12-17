'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTransition } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from '@/lib/toast';

import { OvalButton } from '@/components/common/oval-button';
import { FormError, TextField } from '@/components/common/text-field';
import { applyActionError } from '@/lib/action-form';
import { updateProfileAction } from '@/server/actions/account.actions';
import type { SessionUserDto } from '@/shared/dto/user.dto';
import { profileSchema } from '@/shared/schemas/account';
import { maskPhoneInput } from '@/shared/utils/phone';

const FIELDS = ['firstName', 'lastName', 'phone'] as const;

/** Профиль ЛК (TECH.md §4.9): имя, фамилия, телефон; email — только просмотр. */
export function ProfileForm({ user }: { user: SessionUserDto }) {
  const [pending, startTransition] = useTransition();
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName ?? '',
      phone: user.phone ?? '',
    },
  });

  const submit = handleSubmit((values) => {
    startTransition(async () => {
      const result = await updateProfileAction({
        firstName: values.firstName,
        lastName: values.lastName ?? '',
        phone: values.phone ?? '',
      });
      if (!result.ok) {
        applyActionError(result.error, setError, FIELDS);
        return;
      }
      reset({
        firstName: result.data.firstName,
        lastName: result.data.lastName ?? '',
        phone: result.data.phone ?? '',
      });
      toast.success('Профиль сохранён');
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
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Имя"
          autoComplete="given-name"
          error={errors.firstName?.message}
          {...register('firstName')}
        />
        <TextField
          label="Фамилия"
          autoComplete="family-name"
          error={errors.lastName?.message}
          {...register('lastName')}
        />
      </div>
      <Controller
        control={control}
        name="phone"
        render={({ field }) => (
          <TextField
            label="Телефон"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="+7 (999) 123-45-67"
            error={errors.phone?.message}
            name={field.name}
            ref={field.ref}
            value={field.value}
            onBlur={field.onBlur}
            onChange={(event) => {
              field.onChange(maskPhoneInput(event.target.value, field.value));
            }}
          />
        )}
      />
      <TextField
        label="Email"
        type="email"
        value={user.email}
        readOnly
        disabled
        hint="Email — логин аккаунта, его нельзя изменить"
      />
      <OvalButton type="submit" disabled={pending || !isDirty} className="mt-2 self-start">
        {pending ? 'Сохраняем…' : 'Сохранить'}
      </OvalButton>
    </form>
  );
}
