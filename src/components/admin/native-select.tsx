import { ChevronDown } from 'lucide-react';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export type NativeSelectOption = { value: string; label: string };

type NativeSelectProps = Omit<ComponentProps<'select'>, 'children'> & {
  options: readonly NativeSelectOption[];
  /** Пункт «ничего не выбрано» со значением '' */
  placeholder?: string;
};

/**
 * Выпадающий список админки в стиле полей shadcn. Нативный select: работает в GET-формах
 * фильтров без JS и с register() react-hook-form.
 */
export function NativeSelect({ options, placeholder, className, ...props }: NativeSelectProps) {
  return (
    <div className={cn('relative', className)}>
      <select
        className="h-9 w-full min-w-0 appearance-none rounded-md border border-input bg-bg py-1 pr-8 pl-2.5 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive"
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        strokeWidth={1.5}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-text-muted"
      />
    </div>
  );
}
