'use client';

import { Trash2 } from 'lucide-react';
import { useState, useTransition } from 'react';

import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { Button } from '@/components/ui/button';
import { deleteProductAction } from '@/server/actions/admin-catalog.actions';

/**
 * Жёсткое удаление (TECH.md §4.11.1): только если товара нет в заказах, с подтверждением.
 * Обычный способ убрать товар — снять «Активен» (мягкое удаление).
 */
export function ProductDangerZone({
  productId,
  inOrders,
}: {
  productId: number;
  inOrders: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <section className="flex flex-col gap-2 rounded-lg border border-border-subtle bg-bg p-5">
      <h2 className="text-sm font-medium">Удаление</h2>
      <p className="text-xs text-text-muted">
        {inOrders
          ? 'Товар есть в заказах — удалить его нельзя. Снимите «Активен», чтобы скрыть с витрины.'
          : 'Товар, фото и остатки удалятся без возможности восстановления.'}
      </p>
      <Button
        type="button"
        variant="destructive"
        size="sm"
        disabled={inOrders}
        className="self-start"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
      >
        <Trash2 aria-hidden="true" />
        Удалить навсегда
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Удалить товар навсегда?"
        description="Товар, его фото, размеры и остатки будут удалены. Действие нельзя отменить."
        confirmLabel="Удалить"
        pending={pending}
        error={error}
        onConfirm={() => {
          // действие завершается redirect() на список — React обработает его внутри перехода
          startTransition(async () => {
            const result = await deleteProductAction({ id: productId });
            if (!result.ok) setError(result.error.message);
          });
        }}
      />
    </section>
  );
}
