import { connection } from 'next/server';

import { FavoritesSync } from '@/components/shop/favorites-sync';
import { Footer } from '@/components/shop/footer';
import { Header } from '@/components/shop/header';
import { getServices } from '@/server/container';
import { getCurrentUser } from '@/server/session';

export default async function ShopLayout({ children }: LayoutProps<'/'>) {
  // Витрина читает SQLite при каждом запросе: цены и остатки всегда актуальны,
  // а сборка не зависит от наличия базы
  await connection();
  const user = await getCurrentUser();
  // избранное авторизованного — на сервере; стор получает его копию (TECH.md §4.6)
  const favoriteIds = user ? getServices().favorites.listIds(user.id) : null;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-field focus:bg-bg focus:px-4 focus:py-2 focus:shadow-dropdown"
      >
        Перейти к содержимому
      </a>
      <div className="flex min-h-dvh flex-col">
        <Header user={user} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
      </div>
      <FavoritesSync userId={user?.id ?? null} ids={favoriteIds} />
    </>
  );
}
