'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from '@/lib/toast';

import { OvalButton } from '@/components/common/oval-button';
import { TextField } from '@/components/common/text-field';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { LazyPanelProps } from '@/hooks/use-lazy-panel';
import { subscribeSchema, type SubscribeInput } from '@/shared/schemas/subscribe';

/**
 * Модалка «Подписаться» (TECH.md §4.1) — отдельный чанк вместе с react-hook-form и Zod.
 * Заглушка: адрес проверяется той же схемой, что email в регистрации, но никуда не отправляется.
 */
export function SubscribeDialogContent({ open, onOpenChange, onCloseAutoFocus }: LazyPanelProps) {
  const form = useForm({
    resolver: zodResolver(subscribeSchema),
    defaultValues: { email: '' } satisfies SubscribeInput,
  });
  const { errors } = form.formState;

  const submit = form.handleSubmit(() => {
    onOpenChange(false);
    form.reset();
    toast.success('Спасибо! Будем присылать новости LIORA', {
      description: 'Это демо-версия магазина: адрес нигде не сохраняется.',
    });
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) form.reset();
      }}
    >
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="rounded-none border-border sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-title font-normal lg:text-title-lg">
            Новости LIORA
          </DialogTitle>
          <DialogDescription className="text-body text-text-muted lg:text-body-lg">
            Раз в месяц — новые коллекции, истории украшений и приглашения в бутик.
          </DialogDescription>
        </DialogHeader>
        <form
          noValidate
          onSubmit={(event) => {
            void submit(event);
          }}
          className="flex flex-col gap-5"
        >
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            error={errors.email?.message}
            {...form.register('email')}
          />
          <p className="text-caption text-text-muted">
            Демо-версия: адрес проверяется, но никуда не отправляется и не сохраняется.
          </p>
          <OvalButton type="submit" className="self-center">
            Подписаться
          </OvalButton>
        </form>
      </DialogContent>
    </Dialog>
  );
}
