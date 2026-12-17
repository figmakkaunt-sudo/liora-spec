'use client';

import { CircleCheck } from 'lucide-react';
import { useState, useTransition } from 'react';
import { toast } from '@/lib/toast';

import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { Button } from '@/components/ui/button';
import { markOrderPaidAction } from '@/server/actions/admin-orders.actions';

/** «Отметить оплаченным» (TECH.md §4.11.3): например, оплата наличными при получении. */
export function MarkPaidButton({ orderId, number }: { orderId: number; number: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
      >
        <CircleCheck aria-hidden="true" />
        Отметить оплаченным
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={`Заказ ${number} оплачен?`}
        description="Статус оплаты станет «Оплачен». Снять отметку из админки нельзя."
        confirmLabel="Да, оплачен"
        confirmVariant="default"
        pending={pending}
        error={error}
        onConfirm={() => {
          startTransition(async () => {
            const result = await markOrderPaidAction({ id: orderId });
            if (!result.ok) {
              setError(result.error.message);
              return;
            }
            setOpen(false);
            toast.success(`Заказ ${number} отмечен как оплаченный`);
          });
        }}
      />
    </>
  );
}
