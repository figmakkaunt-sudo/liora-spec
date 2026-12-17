'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle } from 'lucide-react';
import { useId, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from '@/lib/toast';

import { AdminField, fieldAria } from '@/components/admin/admin-field';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { NativeSelect } from '@/components/admin/native-select';
import { FormError } from '@/components/common/text-field';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { applyActionError } from '@/lib/action-form';
import { changeOrderStatusAction } from '@/server/actions/admin-orders.actions';
import { ORDER_STATUS_LABELS } from '@/shared/constants/labels';
import type { OrderStatus, PaymentStatus } from '@/shared/constants/orders';
import type { OrderStatusChangeResultDto } from '@/shared/dto/admin-orders.dto';
import {
  ORDER_STATUS_NOTE_MAX_LENGTH,
  orderStatusFormSchema,
  type OrderStatusFormInput,
} from '@/shared/schemas/admin-orders';

const FIELDS = ['status', 'note'] as const;

type OrderStatusControlProps = {
  orderId: number;
  /** Допустимые переходы — от сервера (OrderStatusMachine); недопустимых в списке нет */
  nextStatuses: readonly OrderStatus[];
  paymentStatus: PaymentStatus;
};

/** «Статус изменён: …», при отмене — сколько вернулось на склад; письмо — отдельным тостом. */
function notify(result: OrderStatusChangeResultDto): void {
  if (result.status === 'cancelled') {
    const parts = [`Заказ отменён, на склад возвращено ${String(result.restockedQuantity)} шт.`];
    if (result.skippedItems > 0) {
      parts.push(
        `Позиций без возврата: ${String(result.skippedItems)} — размер удалён из каталога.`,
      );
    }
    if (result.paymentStatus === 'refunded') parts.push('Оплата отмечена как возвращённая.');
    toast.success(parts.join(' '));
  } else {
    toast.success(`Статус изменён: «${ORDER_STATUS_LABELS[result.status]}»`);
  }
  if (!result.emailSent) {
    toast.warning('Письмо покупателю не отправлено — сообщите о статусе по телефону');
  }
}

/**
 * Смена статуса (TECH.md §4.11.3): список — только допустимые переходы, сервер всё равно
 * проверяет переход. Отмена — с подтверждением: остатки вернутся на склад.
 */
export function OrderStatusControl({
  orderId,
  nextStatuses,
  paymentStatus,
}: OrderStatusControlProps) {
  const ids = useId();
  const [pending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const form = useForm({
    resolver: zodResolver(orderStatusFormSchema),
    defaultValues: { status: nextStatuses[0] ?? 'new', note: '' } satisfies OrderStatusFormInput,
  });
  const { errors } = form.formState;

  if (nextStatuses.length === 0) {
    return <p className="text-sm text-text-muted">Статус конечный — изменить его больше нельзя.</p>;
  }

  const send = () => {
    startTransition(async () => {
      const result = await changeOrderStatusAction({ id: orderId, data: form.getValues() });
      setConfirmOpen(false);
      if (!result.ok) {
        applyActionError(result.error, form.setError, FIELDS);
        return;
      }
      notify(result.data);
    });
  };

  const submit = form.handleSubmit((values) => {
    if (values.status === 'cancelled') setConfirmOpen(true);
    else send();
  });

  const statusId = `${ids}-status`;
  const noteId = `${ids}-note`;
  const noteHint = 'Виден только в админке, в истории заказа';

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void submit(event);
      }}
      className="flex flex-col gap-3"
    >
      <FormError message={errors.root?.message} />
      <AdminField label="Новый статус" htmlFor={statusId} error={errors.status?.message}>
        <NativeSelect
          {...fieldAria(statusId, errors.status?.message)}
          {...form.register('status')}
          options={nextStatuses.map((status) => ({
            value: status,
            label: ORDER_STATUS_LABELS[status],
          }))}
        />
      </AdminField>
      <AdminField label="Комментарий" htmlFor={noteId} error={errors.note?.message} hint={noteHint}>
        <Textarea
          rows={2}
          maxLength={ORDER_STATUS_NOTE_MAX_LENGTH}
          {...fieldAria(noteId, errors.note?.message, noteHint)}
          {...form.register('note')}
        />
      </AdminField>
      <Button type="submit" disabled={pending} className="self-start">
        {pending && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
        Изменить статус
      </Button>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Отменить заказ?"
        description={
          paymentStatus === 'paid'
            ? 'Товары вернутся на склад, оплата будет отмечена как возвращённая. Вернуть отменённый заказ в работу нельзя.'
            : 'Товары вернутся на склад. Вернуть отменённый заказ в работу нельзя.'
        }
        confirmLabel="Отменить заказ"
        cancelLabel="Не отменять"
        pending={pending}
        onConfirm={send}
      />
    </form>
  );
}
