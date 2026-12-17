import { User } from 'lucide-react';
import Link from 'next/link';

import { ICON_BUTTON_CLASSES, ICON_PROPS } from '@/components/common/icon-button';
import { Logo } from '@/components/common/logo';
import { SectionDivider } from '@/components/common/section-divider';
import { AccountMenu } from '@/components/shop/account-menu-loader';
import { CartSheet } from '@/components/shop/cart/cart-sheet';
import { FavoritesLink } from '@/components/shop/favorites-link';
import { MobileMenu } from '@/components/shop/mobile-menu';
import { SearchPanel } from '@/components/shop/search-panel';
import { cn } from '@/lib/utils';
import { LOGIN_LINK, MAIN_NAV } from '@/shared/constants/navigation';
import type { SessionUserDto } from '@/shared/dto/user.dto';

/**
 * Шапка витрины. Desktop: меню слева, логотип по центру, иконки справа.
 * Mobile: бургер, логотип, поиск и корзина. Счётчики появляются после гидратации (TECH.md §5.3.7).
 * Панели (мини-корзина, поиск, меню) грузятся при первом открытии, меню ЛК — только вошедшим.
 */
export function Header({ user }: { user: SessionUserDto | null }) {
  return (
    <header className="bg-bg">
      <div className="container-shop">
        <div className="grid h-18 grid-cols-[1fr_auto_1fr] items-center lg:h-24">
          <div className="flex items-center">
            <div className="-ml-2.5 lg:hidden">
              <MobileMenu signedIn={user !== null} />
            </div>
            <nav aria-label="Основное меню" className="hidden lg:block">
              <ul className="flex items-center gap-12 text-menu">
                {MAIN_NAV.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="transition-colors duration-200 hover:text-link"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <Logo />

          <div className="-mr-2.5 flex items-center justify-end lg:gap-2">
            <SearchPanel />
            {user ? (
              <AccountMenu firstName={user.firstName} className="hidden lg:inline-flex" />
            ) : (
              <Link
                href={LOGIN_LINK.href}
                aria-label={LOGIN_LINK.label}
                className={cn(ICON_BUTTON_CLASSES, 'hidden lg:inline-flex')}
              >
                <User {...ICON_PROPS} />
              </Link>
            )}
            <FavoritesLink className="hidden lg:inline-flex" />
            <CartSheet />
          </div>
        </div>
        <SectionDivider className="hidden lg:block" />
      </div>
    </header>
  );
}
