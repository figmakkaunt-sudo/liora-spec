import { Minus, Plus } from 'lucide-react';

import { cn } from '@/lib/utils';

type QuantityStepperProps = {
  value: number;
  max: number;
  onChange: (value: number) => void;
  /** Название товара — для подписи группы у скринридера */
  label: string;
  className?: string;
};

const STEP_CLASSES =
  'inline-flex size-9 items-center justify-center rounded-pill transition-colors hover:text-link focus-visible:outline-2 focus-visible:outline-ring aria-disabled:cursor-not-allowed aria-disabled:opacity-35 aria-disabled:hover:text-text';

/**
 * Количество «− 2 +» в пределах 1…max. Кнопки на пределе — aria-disabled, а не disabled:
 * так фокус клавиатуры не теряется, когда кнопка перестаёт работать.
 */
export function QuantityStepper({ value, max, onChange, label, className }: QuantityStepperProps) {
  const canDecrease = value > 1;
  const canIncrease = value < max;

  return (
    <div
      role="group"
      aria-label={`Количество: ${label}`}
      className={cn('inline-flex items-center rounded-pill border border-border', className)}
    >
      <button
        type="button"
        aria-label="Уменьшить количество"
        aria-disabled={!canDecrease}
        onClick={() => {
          if (canDecrease) onChange(value - 1);
        }}
        className={STEP_CLASSES}
      >
        <Minus size={14} strokeWidth={1.25} aria-hidden="true" />
      </button>
      <output aria-live="polite" className="min-w-6 text-center text-body tabular-nums">
        {value}
      </output>
      <button
        type="button"
        aria-label="Увеличить количество"
        aria-disabled={!canIncrease}
        onClick={() => {
          if (canIncrease) onChange(value + 1);
        }}
        className={STEP_CLASSES}
      >
        <Plus size={14} strokeWidth={1.25} aria-hidden="true" />
      </button>
    </div>
  );
}
