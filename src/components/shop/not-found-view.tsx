import Form from 'next/form';
import Link from 'next/link';

import { OvalButton } from '@/components/common/oval-button';
import { ScriptHeading } from '@/components/common/script-heading';
import { INPUT_CLASSES } from '@/components/common/text-field';
import { CATALOG_PATH, SEARCH_PATH } from '@/shared/constants/navigation';

const SUGGESTIONS = [
  { href: '/catalog/rings', label: 'Кольца' },
  { href: '/catalog/earrings', label: 'Серьги' },
  { href: '/new', label: 'Новинки' },
  { href: '/collections', label: 'Коллекции' },
] as const;

/**
 * Страница «не найдено» в стиле витрины (TECH.md §4.10): крупное «404», поиск по каталогу,
 * популярные разделы и возврат в каталог.
 */
export function NotFoundView() {
  return (
    <div className="container-shop flex flex-col items-center py-section text-center lg:py-section-lg">
      <p aria-hidden="true" className="font-display text-giant font-normal text-accent">
        404
      </p>
      <ScriptHeading as="h1" className="mt-4">
        Страница не найдена
      </ScriptHeading>
      <p className="mt-4 max-w-md text-text-muted">
        Возможно, ссылка устарела или украшение больше не продаётся. Попробуйте найти его в
        каталоге.
      </p>

      <Form action={SEARCH_PATH} role="search" className="mt-8 flex w-full max-w-md gap-2">
        <label htmlFor="not-found-search" className="sr-only">
          Поиск украшений
        </label>
        <input
          id="not-found-search"
          type="search"
          name="q"
          placeholder="Например, кольцо с сапфиром"
          className={INPUT_CLASSES}
        />
        <button
          type="submit"
          className="h-11 shrink-0 rounded-field border border-border px-5 transition-colors duration-200 hover:bg-accent-soft"
        >
          Найти
        </button>
      </Form>

      <nav aria-label="Популярные разделы" className="mt-8">
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          {SUGGESTIONS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="text-link hover:underline">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <OvalButton href={CATALOG_PATH} className="mt-10">
        В каталог
      </OvalButton>
    </div>
  );
}
