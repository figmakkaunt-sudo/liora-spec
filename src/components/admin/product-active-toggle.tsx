'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useTransition } from 'react';
import { toast } from '@/lib/toast';

import { Button } from '@/components/ui/button';
import { setProductActiveAction } from '@/server/actions/admin-catalog.actions';

/** Мягкое удаление (TECH.md §4.11.1): «Скрыть» ставит is_active = 0, «Показать» — обратно. */
export function ProductActiveToggle({
  id,
  name,
  active,
}: {
  id: number;
  name: string;
  active: boolean;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={pending}
      aria-label={active ? `Скрыть с витрины: ${name}` : `Показать на витрине: ${name}`}
      onClick={() => {
        startTransition(async () => {
          const result = await setProductActiveAction({ id, active: !active });
          if (!result.ok) toast.error(result.error.message);
          else toast.success(active ? `«${name}» скрыт с витрины` : `«${name}» снова на витрине`);
        });
      }}
    >
      {active ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
      {active ? 'Скрыть' : 'Показать'}
    </Button>
  );
}
