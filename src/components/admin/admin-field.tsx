import type { ReactNode } from 'react';

import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type AdminFieldProps = {
  label: string;
  htmlFor: string;
  error?: string | undefined;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
  children: ReactNode;
};

/** Подпись + поле + подсказка или ошибка — обёртка полей форм админки (TECH.md §8.3). */
export function AdminField({
  label,
  htmlFor,
  error,
  hint,
  required,
  className,
  children,
}: AdminFieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label htmlFor={htmlFor}>
        {label}
        {required && (
          <span aria-hidden="true" className="text-danger">
            *
          </span>
        )}
      </Label>
      {children}
      {error ? (
        <p id={`${htmlFor}-message`} className="text-xs text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${htmlFor}-message`} className="text-xs text-text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

/** aria-атрибуты поля с ошибкой/подсказкой — для Input/Textarea/SelectTrigger */
export function fieldAria(id: string, error?: string, hint?: unknown) {
  return {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error || hint ? `${id}-message` : undefined,
  } as const;
}
