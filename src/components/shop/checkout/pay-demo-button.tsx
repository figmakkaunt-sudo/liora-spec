'use client';

import { LoaderCircle } from 'lucide-react';
import { useState, useTransition } from 'react';

import { FormError } from '@/components/common/text-field';
import { payOrderDemoAction } from '@/server/actions/order.actions';

/** «Оплатить (демо)»: действие ставит «Оплачен» и переводит на страницу успеха. */
export function PayDemoButton({ number }: { number: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-3">
      <FormError message={error ?? undefined} />
      <button
        type="button"
        disabled={pending}
        aria-busy={pending}
        onClick={() => {
          setError(null);
          // действие завершается redirect() — React обработает его внутри перехода
          startTransition(async () => {
            const result = await payOrderDemoAction({ number });
            if (!result.ok) setError(result.error.message);
          });
        }}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-field bg-accent px-10 text-body text-text transition-colors duration-300 ease-out hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-70 lg:h-14 lg:text-body-lg"
      >
        {pending && (
          <LoaderCircle
            size={18}
            strokeWidth={1.5}
            aria-hidden="true"
            className="motion-safe:animate-spin"
          />
        )}
        {pending ? 'Оплачиваем…' : 'Оплатить (демо)'}
      </button>
    </div>
  );
}
