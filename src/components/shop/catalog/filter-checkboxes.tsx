'use client';

import { useId } from 'react';

import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

type Option<T> = { value: T; label: string };

const COLUMN_CLASSES = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3' } as const;

/** Подписи с единицами («16 см») в узкой колонке фильтров не помещаются по три в ряд. */
export function sizeColumns(options: readonly { label: string }[]): 2 | 3 {
  return options.some((option) => option.label.includes(' ')) ? 2 : 3;
}

type FilterCheckboxesProps<T extends string | number> = {
  options: readonly Option<T>[];
  selected: readonly T[];
  onToggle: (value: T) => void;
  /** Размеры — в 3 колонки (TECH.md §4.3.1); с единицами («16 см») — в 2 */
  columns?: 1 | 2 | 3;
  legend: string;
};

export function FilterCheckboxes<T extends string | number>({
  options,
  selected,
  onToggle,
  columns = 1,
  legend,
}: FilterCheckboxesProps<T>) {
  const id = useId();

  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <ul className={cn('grid gap-x-3 gap-y-2.5', COLUMN_CLASSES[columns])}>
        {options.map((option) => {
          const inputId = `${id}-${String(option.value)}`;
          return (
            <li key={option.value} className="flex items-center gap-2.5">
              <Checkbox
                id={inputId}
                checked={selected.includes(option.value)}
                onCheckedChange={() => {
                  onToggle(option.value);
                }}
                className="rounded-field border-text-muted"
              />
              <label
                htmlFor={inputId}
                className="cursor-pointer text-body leading-none whitespace-nowrap"
              >
                {option.label}
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
