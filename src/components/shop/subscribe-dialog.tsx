'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';

import { useLazyPanel } from '@/hooks/use-lazy-panel';

const loadDialog = () => import('@/components/shop/subscribe-dialog-content');
const SubscribeDialogContent = dynamic(
  () => loadDialog().then((module) => module.SubscribeDialogContent),
  { ssr: false },
);

/** Кнопка «Подписаться» в подвале; модалка с формой грузится при первом открытии. */
export function SubscribeDialog({ triggerClassName }: { triggerClassName: string }) {
  const [open, setOpen] = useState(false);
  const dialog = useLazyPanel(open, loadDialog);

  return (
    <>
      <button
        type="button"
        {...dialog.triggerProps}
        onClick={() => {
          setOpen(true);
        }}
        className={triggerClassName}
      >
        Подписаться
      </button>
      {dialog.mounted && (
        <SubscribeDialogContent
          open={open}
          onOpenChange={setOpen}
          onCloseAutoFocus={dialog.restoreFocus}
        />
      )}
    </>
  );
}
