'use client';

import { useId, type Ref } from 'react';

import { FieldLabel, FieldMessage } from '@/components/common/text-field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

export type SelectOption = { value: string; label: string };

type SelectFieldProps = {
  label: string;
  /** '' — ничего не выбрано, показывается placeholder */
  value: string;
  onValueChange: (value: string) => void;
  onBlur?: () => void;
  options: readonly SelectOption[];
  placeholder: string;
  error?: string | undefined;
  hint?: string | undefined;
  required?: boolean;
  disabled?: boolean;
  /** boxed — как поля формы; underline — вложенный выбор (пункт выдачи СДЭК на макете) */
  variant?: 'boxed' | 'underline';
  /** Для react-hook-form: фокус на поле с ошибкой */
  triggerRef?: Ref<HTMLButtonElement>;
  name?: string;
  className?: string;
};

const TRIGGER_CLASSES: Record<NonNullable<SelectFieldProps['variant']>, string> = {
  boxed:
    'h-11 rounded-field border border-border bg-bg px-3 focus-visible:border-link aria-invalid:border-danger',
  underline:
    'h-11 rounded-none border-0 border-b border-border bg-transparent px-0 focus-visible:border-link aria-invalid:border-danger',
};

/** Выбор из списка в стиле полей витрины (design/README.md): подпись, ошибка, подсказка. */
export function SelectField({
  label,
  value,
  onValueChange,
  onBlur,
  options,
  placeholder,
  error,
  hint,
  required,
  disabled,
  variant = 'boxed',
  triggerRef,
  name,
  className,
}: SelectFieldProps) {
  const fieldId = useId();
  const messageId = `${fieldId}-message`;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <FieldLabel htmlFor={fieldId} required={required}>
        {label}
      </FieldLabel>
      <Select
        value={value}
        onValueChange={onValueChange}
        name={name}
        disabled={disabled}
        required={required}
      >
        <SelectTrigger
          id={fieldId}
          ref={triggerRef}
          onBlur={onBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={cn(
            'w-full text-body text-text shadow-none focus-visible:ring-0 aria-invalid:ring-0 data-placeholder:text-text-muted lg:text-body-lg [&_svg]:text-text-muted',
            TRIGGER_CLASSES[variant],
          )}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent
          position="popper"
          className="max-h-72 rounded-field border border-border shadow-dropdown ring-0"
        >
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} className="py-2 text-body">
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldMessage id={messageId} error={error} hint={hint} />
    </div>
  );
}
