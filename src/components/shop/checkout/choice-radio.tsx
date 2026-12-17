'use client';

import type { ReactNode } from 'react';

import { RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';

type ChoiceRadioProps = {
  id: string;
  value: string;
  selected: boolean;
  label: ReactNode;
  icon?: ReactNode;
  /** Справа от подписи: например, стоимость доставки */
  aside?: ReactNode;
  /** Под выбранным вариантом: пояснение или поля способа */
  children?: ReactNode;
  /** framed — выбранный вариант в рамке на фоне accent-soft (способ оплаты на макете);
   * отступ есть у всех вариантов, чтобы кружки оплаты и доставки стояли на одной линии */
  framed?: boolean;
};

/**
 * Вариант выбора способа оплаты/доставки: кружок (выбранный — заливка акцентным цветом,
 * как на макете), иконка, подпись. Подпись — label кружка: клик по ней тоже выбирает.
 */
export function ChoiceRadio({
  id,
  value,
  selected,
  label,
  icon,
  aside,
  children,
  framed = false,
}: ChoiceRadioProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 border border-transparent px-4 py-2 transition-colors',
        framed && selected && 'border-border bg-accent-soft py-3',
      )}
    >
      <div className="flex items-center gap-3">
        <RadioGroupItem
          id={id}
          value={value}
          className="size-4.5 border-accent-strong bg-bg focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-checked:border-accent-strong data-checked:bg-accent [&_[data-slot=radio-group-indicator]_span]:hidden"
        />
        <label
          htmlFor={id}
          className="flex flex-1 cursor-pointer items-center gap-2.5 py-1 [&_svg]:shrink-0 [&_svg]:text-text-muted"
        >
          {icon}
          <span className="flex-1">{label}</span>
          {aside && <span className="text-caption whitespace-nowrap text-text-muted">{aside}</span>}
        </label>
      </div>
      {selected && children && <div className="pl-7.5">{children}</div>}
    </div>
  );
}
