'use client';

import { User } from 'lucide-react';
import Link from 'next/link';
import { useTransition } from 'react';

import { ICON_BUTTON_CLASSES, ICON_PROPS } from '@/components/common/icon-button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { logoutAction } from '@/server/actions/auth.actions';
import { favoritesActions } from '@/stores/favorites.store';

type AccountMenuProps = {
  firstName: string;
  className?: string;
};

const ITEM_CLASSES = 'cursor-pointer px-3 py-2 text-body';

/**
 * Меню ЛК в шапке для вошедшего пользователя: Профиль, Заказы, Выход (TECH.md §10, этап 5).
 * Гостю шапка рендерит обычную ссылку на вход — код меню (Radix DropdownMenu) он не загружает.
 */
export function AccountMenu({ firstName, className }: AccountMenuProps) {
  const [pending, startTransition] = useTransition();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Личный кабинет: ${firstName}`}
        className={cn(ICON_BUTTON_CLASSES, className)}
      >
        <User {...ICON_PROPS} />
        {/* вошедший пользователь — маленькая отметка на иконке */}
        <span
          aria-hidden="true"
          className="absolute right-2 bottom-2 size-1.5 rounded-pill bg-accent-strong"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-52 rounded-field border border-border p-1 shadow-dropdown ring-0"
      >
        <DropdownMenuLabel className="px-3 py-2 text-caption font-normal text-text-muted">
          {firstName}
        </DropdownMenuLabel>
        <DropdownMenuItem asChild className={ITEM_CLASSES}>
          <Link href="/account">Профиль</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={ITEM_CLASSES}>
          <Link href="/account/orders">Заказы</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-border-subtle" />
        <DropdownMenuItem
          disabled={pending}
          className={ITEM_CLASSES}
          onSelect={() => {
            startTransition(async () => {
              favoritesActions.leaveAccount();
              await logoutAction(undefined);
            });
          }}
        >
          Выход
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
