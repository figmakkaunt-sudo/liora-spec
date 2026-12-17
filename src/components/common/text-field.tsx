import { useId, type ComponentProps, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

/** Поле формы витрины (design/README.md): высота 44 px, тонкая обводка, фокус — цвет link. */
export const INPUT_CLASSES =
  'h-11 w-full min-w-0 rounded-field border border-border bg-bg px-3 text-body text-text transition-colors placeholder:text-text-muted focus:border-link focus:outline-none aria-invalid:border-danger disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-text-muted lg:text-body-lg';

type TextFieldProps = Omit<ComponentProps<'input'>, 'className'> & {
  label: string;
  /** Сообщение об ошибке — у поля и для скринридера (aria-describedby) */
  error?: string | undefined;
  hint?: ReactNode;
  className?: string;
};

/** Подпись + поле + подсказка/ошибка. Совместимо с register() из react-hook-form. */
export function TextField({ label, error, hint, id, className, ...inputProps }: TextFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const messageId = `${fieldId}-message`;
  const hasMessage = Boolean(error) || Boolean(hint);

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <FieldLabel htmlFor={fieldId} required={inputProps.required}>
        {label}
      </FieldLabel>
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={hasMessage ? messageId : undefined}
        className={INPUT_CLASSES}
        {...inputProps}
      />
      <FieldMessage id={messageId} error={error} hint={hint} />
    </div>
  );
}

/** Подпись поля; у обязательного — звёздочка (скринридер узнаёт об этом из required). */
export function FieldLabel({
  htmlFor,
  required,
  children,
}: {
  htmlFor: string;
  required?: boolean | undefined;
  children: ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="text-caption">
      {children}
      {required && <span aria-hidden="true"> *</span>}
    </label>
  );
}

/** Ошибка (danger) или подсказка (muted) под полем. */
export function FieldMessage({
  id,
  error,
  hint,
}: {
  id: string;
  error?: string | undefined;
  hint?: ReactNode;
}) {
  if (error) {
    return (
      <p id={id} className="text-caption text-danger">
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} className="text-caption text-text-muted">
        {hint}
      </p>
    );
  }
  return null;
}

/** Общая ошибка формы (не относится к конкретному полю). */
export function FormError({ message }: { message?: string | undefined }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="border border-danger/40 bg-surface-warm px-3 py-2 text-caption text-danger"
    >
      {message}
    </p>
  );
}
