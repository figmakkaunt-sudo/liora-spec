import { connection } from 'next/server';

import { Logo } from '@/components/common/logo';
import { STORE } from '@/shared/constants/store';

/**
 * Страницы входа и регистрации (TECH.md §4.8): в стиле витрины — логотип и центрированная
 * карточка с каллиграфическим заголовком, без меню и корзины.
 */
export default async function AuthLayout({ children }: LayoutProps<'/'>) {
  // страницы читают сессию и сроки кодов при каждом запросе
  await connection();

  return (
    <div className="flex min-h-dvh flex-col bg-surface-warm">
      <header className="flex justify-center px-4 pt-8 pb-6 lg:pt-12 lg:pb-8">
        <Logo />
      </header>
      <main id="main" className="flex flex-1 justify-center px-4 pb-12 lg:pb-section">
        <div className="h-fit w-full max-w-md border border-border bg-bg px-5 py-8 sm:px-10 sm:py-10">
          {children}
        </div>
      </main>
      <footer className="px-4 pb-6 text-center text-caption text-text-muted">
        © {new Date().getFullYear()} {STORE.name}
      </footer>
    </div>
  );
}
