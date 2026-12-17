'use client';

import { Ban, MoreHorizontal, ShieldCheck, ShieldOff, Unlock } from 'lucide-react';
import { useState, useTransition } from 'react';
import { toast } from '@/lib/toast';

import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { setUserBlockedAction, setUserRoleAction } from '@/server/actions/admin-users.actions';
import type { UserRole, UserStatus } from '@/shared/constants/user';
import type { ActionResult } from '@/shared/types/action-result';

type UserAccessActionsProps = {
  user: { id: number; name: string; role: UserRole; status: UserStatus };
  /** menu — «⋯» в строке таблицы; buttons — кнопки в карточке пользователя */
  layout: 'menu' | 'buttons';
};

type Change = {
  title: string;
  description: string;
  confirmLabel: string;
  destructive: boolean;
  success: string;
  run: () => Promise<ActionResult<unknown>>;
};

/** Подтверждения действий: что произойдёт с пользователем (имя — в именительном падеже, оно не склоняется). */
function changesFor(user: UserAccessActionsProps['user']) {
  const blocked = user.status === 'blocked';
  const admin = user.role === 'admin';
  const block: Change = blocked
    ? {
        title: 'Разблокировать пользователя?',
        description: `${user.name} снова сможет войти в аккаунт.`,
        confirmLabel: 'Разблокировать',
        destructive: false,
        success: `${user.name}: доступ восстановлен`,
        run: () => setUserBlockedAction({ id: user.id, blocked: false }),
      }
    : {
        title: 'Заблокировать пользователя?',
        description: `${user.name} выйдет со всех устройств и не сможет войти, пока аккаунт не разблокируют. Заказы сохранятся.`,
        confirmLabel: 'Заблокировать',
        destructive: true,
        success: `${user.name}: аккаунт заблокирован, сессии завершены`,
        run: () => setUserBlockedAction({ id: user.id, blocked: true }),
      };
  const role: Change = admin
    ? {
        title: 'Снять права администратора?',
        description: `${user.name} станет покупателем и сразу потеряет доступ к админ-панели.`,
        confirmLabel: 'Снять права',
        destructive: true,
        success: `${user.name} теперь покупатель`,
        run: () => setUserRoleAction({ id: user.id, role: 'customer' }),
      }
    : {
        title: 'Назначить администратором?',
        description: `${user.name} получит доступ к админ-панели: заказам, товарам и другим пользователям.`,
        confirmLabel: 'Сделать администратором',
        destructive: false,
        success: `${user.name} теперь администратор`,
        run: () => setUserRoleAction({ id: user.id, role: 'admin' }),
      };
  return { block, role };
}

/**
 * Блокировка и смена роли (TECH.md §4.11.4) — с подтверждением. Над своей учётной записью
 * компонент не показывается; сервер тоже отказывает.
 */
export function UserAccessActions({ user, layout }: UserAccessActionsProps) {
  const [change, setChange] = useState<Change | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const { block, role } = changesFor(user);
  const blocked = user.status === 'blocked';
  const admin = user.role === 'admin';

  const open = (next: Change) => {
    setError(null);
    setChange(next);
  };
  const blockIcon = blocked ? <Unlock aria-hidden="true" /> : <Ban aria-hidden="true" />;
  const roleIcon = admin ? <ShieldOff aria-hidden="true" /> : <ShieldCheck aria-hidden="true" />;
  const blockLabel = blocked ? 'Разблокировать' : 'Заблокировать';
  const roleLabel = admin ? 'Снять права администратора' : 'Сделать администратором';

  return (
    <>
      {layout === 'menu' ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`Действия: ${user.name}`}>
              <MoreHorizontal aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onSelect={() => {
                open(block);
              }}
            >
              {blockIcon}
              {blockLabel}
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                open(role);
              }}
            >
              {roleIcon}
              {roleLabel}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={blocked ? 'outline' : 'destructive'}
            onClick={() => {
              open(block);
            }}
          >
            {blockIcon}
            {blockLabel}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              open(role);
            }}
          >
            {roleIcon}
            {roleLabel}
          </Button>
        </div>
      )}
      <ConfirmDialog
        open={change !== null}
        onOpenChange={(next) => {
          if (!next) setChange(null);
        }}
        title={change?.title ?? ''}
        description={change?.description ?? ''}
        confirmLabel={change?.confirmLabel ?? ''}
        confirmVariant={change?.destructive ? 'destructive' : 'default'}
        pending={pending}
        error={error}
        onConfirm={() => {
          if (!change) return;
          startTransition(async () => {
            const result = await change.run();
            if (!result.ok) {
              setError(result.error.message);
              return;
            }
            setChange(null);
            toast.success(change.success);
          });
        }}
      />
    </>
  );
}
