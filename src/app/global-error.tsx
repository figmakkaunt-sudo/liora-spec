'use client';

import './globals.css';

/**
 * Последний рубеж: ошибка в корневом layout. Заменяет весь документ, поэтому свои html и body;
 * шрифты бренда здесь не подключены — системные из токенов.
 */
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="ru">
      <body className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center">
        <p className="text-logo font-light uppercase">LIORA</p>
        <h1 className="font-display text-title">Сайт временно недоступен</h1>
        <p className="max-w-md text-text-muted">Попробуйте обновить страницу через минуту.</p>
        <button
          type="button"
          onClick={reset}
          className="h-11 rounded-pill border border-accent px-8 transition-colors hover:bg-accent-soft"
        >
          Обновить
        </button>
      </body>
    </html>
  );
}
