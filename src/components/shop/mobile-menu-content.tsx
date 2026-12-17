'use client';

import { Heart, LogOut, User } from 'lucide-react';
import Link from 'next/link';

import { LogoutButton } from '@/components/account/logout-button';
import { ICON_PROPS } from '@/components/common/icon-button';
import { ScriptHeading } from '@/components/common/script-heading';
import { SectionDivider } from '@/components/common/section-divider';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import type { LazyPanelProps } from '@/hooks/use-lazy-panel';
import { ACCOUNT_LINK, FAVORITES_LINK, LOGIN_LINK, MAIN_NAV } from '@/shared/constants/navigation';
import { useFavoritesCount } from '@/stores/favorites.store';

/**
 * Бургер-меню mobile (отдельный чанк): разделы магазина, избранное (со счётчиком) и ЛК —
 * гостю «Войти», вошедшему «Личный кабинет» и «Выход».
 */
export function MobileMenuContent({
  signedIn,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: LazyPanelProps & { signedIn: boolean }) {
  const favoritesCount = useFavoritesCount();
  const secondaryLinks = [
    { ...FAVORITES_LINK, Icon: Heart, count: favoritesCount },
    { ...(signedIn ? ACCOUNT_LINK : LOGIN_LINK), Icon: User, count: null },
  ];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" onCloseAutoFocus={onCloseAutoFocus} className="gap-0 p-0">
        <SheetHeader className="px-6 pt-6 pb-2">
          <SheetTitle asChild>
            <ScriptHeading as="h2" size="title">
              Меню
            </ScriptHeading>
          </SheetTitle>
          <SheetDescription className="sr-only">Разделы магазина</SheetDescription>
        </SheetHeader>
        <nav aria-label="Мобильное меню" className="flex flex-col gap-6 px-6 py-4">
          <ul className="flex flex-col gap-4 text-body-lg">
            {MAIN_NAV.map((link) => (
              <li key={link.href}>
                <SheetClose asChild>
                  <Link href={link.href} className="block py-1 hover:text-link">
                    {link.label}
                  </Link>
                </SheetClose>
              </li>
            ))}
          </ul>
          <SectionDivider />
          <ul className="flex flex-col gap-4 text-body-lg">
            {secondaryLinks.map(({ href, label, Icon, count }) => (
              <li key={href}>
                <SheetClose asChild>
                  <Link href={href} className="flex items-center gap-3 py-1 hover:text-link">
                    <Icon {...ICON_PROPS} />
                    {label}
                    {count ? (
                      <span className="text-caption text-text-muted tabular-nums">
                        <span className="sr-only">, товаров: </span>
                        {count}
                      </span>
                    ) : null}
                  </Link>
                </SheetClose>
              </li>
            ))}
            {signedIn && (
              <li>
                <LogoutButton className="flex items-center gap-3 py-1 text-text-muted hover:text-link disabled:opacity-50">
                  <LogOut {...ICON_PROPS} />
                  Выход
                </LogoutButton>
              </li>
            )}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
