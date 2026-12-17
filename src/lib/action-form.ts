import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

import type { ActionError } from '@/shared/types/action-result';

/**
 * Ошибка server action → react-hook-form (TECH.md §5.3.5): ошибки полей формы — к полям,
 * остальное — общей ошибкой формы (errors.root).
 */
export function applyActionError<T extends FieldValues>(
  error: ActionError,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
): void {
  let attached = false;
  for (const [field, messages] of Object.entries(error.fieldErrors ?? {})) {
    const target = fields.find((name) => name === field);
    const message = messages[0];
    if (target && message) {
      setError(target, { type: 'server', message }, { shouldFocus: !attached });
      attached = true;
    }
  }
  if (!attached) setError('root', { type: 'server', message: error.message });
}
