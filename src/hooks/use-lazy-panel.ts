import { useCallback, useRef, useState } from 'react';

/** Пропсы ленивой панели: открытость управляется кнопкой, фокус после закрытия — ей же. */
export type LazyPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus: (event: Event) => void;
};

/**
 * Панель, код которой грузится отдельным чанком (Radix Dialog/Popover, формы): на странице —
 * только кнопка. Чанк начинает грузиться при наведении или фокусе на кнопку, панель монтируется
 * при первом открытии и дальше остаётся смонтированной (анимация закрытия, мгновенное повторное
 * открытие). Кнопка — своя, а не Trigger из Radix: тот потянул бы весь Dialog в основной бандл.
 * Поэтому её ARIA-атрибуты и возврат фокуса после закрытия — здесь.
 */
export function useLazyPanel<T extends HTMLElement = HTMLButtonElement>(
  open: boolean,
  load: () => Promise<unknown>,
) {
  const [mounted, setMounted] = useState(open);
  // производное состояние: однажды открытая панель остаётся смонтированной
  if (open && !mounted) setMounted(true);
  const triggerRef = useRef<T>(null);

  const preload = useCallback(() => {
    // ошибку сети покажет next/dynamic при открытии; здесь — только прогрев
    load().catch(() => undefined);
  }, [load]);

  /** Для onCloseAutoFocus: Radix вернул бы фокус своему Trigger, которого нет. */
  const restoreFocus = useCallback((event: Event) => {
    event.preventDefault();
    triggerRef.current?.focus();
  }, []);

  return {
    mounted,
    triggerRef,
    restoreFocus,
    triggerProps: {
      ref: triggerRef,
      'aria-haspopup': 'dialog' as const,
      'aria-expanded': open,
      onPointerEnter: preload,
      onFocus: preload,
    },
  };
}
