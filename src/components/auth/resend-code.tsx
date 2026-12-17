'use client';

import { useEffect, useState, useTransition } from 'react';

type ResendCodeProps = {
  /** Секунд до разрешения повтора — с сервера (пауза 60 с проверяется и там) */
  initialSeconds: number;
  /** Отправка кода; вернуть новую паузу или null при ошибке */
  onResend: () => Promise<number | null>;
};

function formatSeconds(seconds: number): string {
  return `${String(Math.floor(seconds / 60))}:${String(seconds % 60).padStart(2, '0')}`;
}

/** «Отправить код повторно» с таймером (TECH.md §4.8.2): кнопка доступна через 60 секунд. */
export function ResendCode({ initialSeconds, onResend }: ResendCodeProps) {
  // момент окончания паузы по часам клиента; в разметку попадает только remaining
  const [deadline, setDeadline] = useState(() => Date.now() + initialSeconds * 1000);
  const [remaining, setRemaining] = useState(initialSeconds);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) window.clearInterval(timer);
    }, 250);
    return () => {
      window.clearInterval(timer);
    };
  }, [deadline]);

  if (remaining > 0) {
    return (
      <p className="text-center text-caption text-text-muted">
        Отправить код повторно можно через {formatSeconds(remaining)}
      </p>
    );
  }

  return (
    <p className="text-center">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          startTransition(async () => {
            const seconds = await onResend();
            if (seconds !== null) {
              setDeadline(Date.now() + seconds * 1000);
              setRemaining(seconds);
            }
          });
        }}
        className="py-1 text-caption text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
      >
        {pending ? 'Отправляем…' : 'Отправить код повторно'}
      </button>
    </p>
  );
}
