'use client';

import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react';

import { cn } from '@/lib/utils';
import { VERIFICATION_CODE_LENGTH } from '@/shared/constants/auth';

type CodeInputProps = {
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  disabled?: boolean;
  /** id подписи группы ячеек */
  labelledBy: string;
  describedBy?: string | undefined;
  autoFocus?: boolean;
};

/**
 * Код из письма — 6 ячеек (TECH.md §4.8.2): автопереход вперёд, Backspace — назад,
 * вставка из буфера раскладывает цифры, браузер может подставить код из SMS/почты
 * (autocomplete="one-time-code").
 */
export function CodeInput({
  value,
  onChange,
  invalid = false,
  disabled = false,
  labelledBy,
  describedBy,
  autoFocus = false,
}: CodeInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: VERIFICATION_CODE_LENGTH }, (_, index) => value[index] ?? '');

  const focus = (index: number) => {
    refs.current[Math.max(0, Math.min(index, VERIFICATION_CODE_LENGTH - 1))]?.focus();
  };

  /** Цифры, начиная с ячейки index; лишнее отбрасывается. */
  const fill = (index: number, typed: string) => {
    const incoming = typed.replace(/\D/g, '');
    if (!incoming) return;
    const next = digits.slice();
    // в incoming только цифры ASCII — посимвольный разбор безопасен
    for (let offset = 0; offset < incoming.length; offset++) {
      if (index + offset < VERIFICATION_CODE_LENGTH) next[index + offset] = incoming.charAt(offset);
    }
    onChange(next.join('').slice(0, VERIFICATION_CODE_LENGTH));
    focus(index + incoming.length);
  };

  const clear = (index: number) => {
    const next = digits.slice();
    next[index] = '';
    onChange(next.join('').trimEnd());
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !digits[index]) {
      event.preventDefault();
      clear(index - 1);
      focus(index - 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focus(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      focus(index + 1);
    }
  };

  const handlePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    fill(index, event.clipboardData.getData('text'));
  };

  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      className="flex justify-center gap-2 sm:gap-3"
    >
      {digits.map((digit, index) => (
        <input
          // ячейки фиксированы по позиции — индекс здесь и есть стабильный ключ
          key={index}
          ref={(element) => {
            refs.current[index] = element;
          }}
          value={digit}
          onChange={(event) => {
            if (event.target.value === '') clear(index);
            else fill(index, event.target.value.slice(-VERIFICATION_CODE_LENGTH));
          }}
          onKeyDown={(event) => {
            handleKeyDown(index, event);
          }}
          onPaste={(event) => {
            handlePaste(index, event);
          }}
          onFocus={(event) => {
            event.target.select();
          }}
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          pattern="[0-9]*"
          maxLength={VERIFICATION_CODE_LENGTH}
          autoFocus={autoFocus && index === 0}
          disabled={disabled}
          aria-label={`Цифра ${String(index + 1)} из ${String(VERIFICATION_CODE_LENGTH)}`}
          aria-invalid={invalid || undefined}
          className={cn(
            'size-11 rounded-field border border-border bg-bg text-center font-display text-title tabular-nums transition-colors focus:border-link focus:outline-none sm:size-12',
            invalid && 'border-danger',
            disabled && 'bg-surface-muted',
          )}
        />
      ))}
    </div>
  );
}
