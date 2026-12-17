'use client';

import { useState } from 'react';

import { Slider } from '@/components/ui/slider';
import { formatPrice } from '@/lib/format-price';

type PriceBounds = { priceMin: number | undefined; priceMax: number | undefined };

type PriceRangeFilterProps = {
  /** Границы цены в текущей категории, рубли */
  range: { min: number; max: number };
  value: PriceBounds;
  onCommit: (bounds: PriceBounds) => void;
};

const formatRubles = (rubles: number) => formatPrice(rubles * 100);

/**
 * Двухползунковый слайдер цены (рубли). Положение у края диапазона не пишется в URL —
 * так ссылка без фильтра цены остаётся короткой.
 * Состояние сбрасывается родителем через key при смене значений в URL.
 */
export function PriceRangeFilter({ range, value, onCommit }: PriceRangeFilterProps) {
  const [values, setValues] = useState<[number, number]>([
    clamp(value.priceMin ?? range.min, range),
    clamp(value.priceMax ?? range.max, range),
  ]);

  if (range.min >= range.max) {
    return <p className="text-body text-text-muted">{formatRubles(range.min)}</p>;
  }

  const step = range.max - range.min > 20_000 ? 100 : 10;

  return (
    <div className="flex flex-col gap-3">
      <Slider
        min={range.min}
        max={range.max}
        step={step}
        value={values}
        minStepsBetweenThumbs={1}
        onValueChange={(next) => {
          setValues([next[0] ?? range.min, next[1] ?? range.max]);
        }}
        onValueCommit={(next) => {
          const [min = range.min, max = range.max] = next;
          onCommit({
            priceMin: min > range.min ? min : undefined,
            priceMax: max < range.max ? max : undefined,
          });
        }}
        aria-label="Цена, рубли"
        thumbLabels={['Цена от', 'Цена до']}
      />
      <div className="flex justify-between text-caption" aria-live="polite">
        <span>{formatRubles(values[0])}</span>
        <span>{formatRubles(values[1])}</span>
      </div>
    </div>
  );
}

function clamp(rubles: number, range: { min: number; max: number }): number {
  return Math.min(Math.max(rubles, range.min), range.max);
}
