'use client';

import { useTransition, type ReactNode } from 'react';

import { logoutAction } from '@/server/actions/auth.actions';
import { favoritesActions } from '@/stores/favorites.store';

type LogoutButtonProps = {
  className?: string;
  children?: ReactNode;
};

/** «Выход»: сессия удаляется на сервере, копия избранного аккаунта — из браузера. */
export function LogoutButton({ className, children = 'Выход' }: LogoutButtonProps) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          favoritesActions.leaveAccount();
          await logoutAction(undefined);
        });
      }}
      className={className}
    >
      {pending ? 'Выходим…' : children}
    </button>
  );
}
