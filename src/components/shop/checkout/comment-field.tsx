'use client';

import { useState } from 'react';

import { FieldMessage } from '@/components/common/text-field';
import {
  SECTION_TITLE_CLASSES,
  useCheckoutForm,
  useFieldError,
} from '@/components/shop/checkout/checkout-form-context';
import { cn } from '@/lib/utils';
import { ORDER_COMMENT_MAX_LENGTH } from '@/shared/constants/orders';

/**
 * Комментарий к заказу (TECH.md §4.7). Desktop — раздел с полем, как на макете;
 * mobile — ссылка «Добавить к заказу комментарий», раскрывающая поле (mobile-макет).
 */
export function CommentField() {
  const { register } = useCheckoutForm();
  const error = useFieldError('comment');
  const [open, setOpen] = useState(false);
  const expanded = open || Boolean(error);

  return (
    <section aria-labelledby="checkout-comment-title" className="flex flex-col gap-4">
      <h2
        id="checkout-comment-title"
        className={cn(SECTION_TITLE_CLASSES, !expanded && 'sr-only lg:not-sr-only')}
      >
        Комментарий
      </h2>
      {!expanded && (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
          }}
          className="self-start py-1 text-link underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-ring lg:hidden"
        >
          Добавить к заказу комментарий
        </button>
      )}
      <div className={cn('flex flex-col gap-1.5', !expanded && 'hidden lg:flex')}>
        <textarea
          rows={4}
          maxLength={ORDER_COMMENT_MAX_LENGTH}
          placeholder="Напишите, что Вас интересует"
          aria-labelledby="checkout-comment-title"
          aria-invalid={error ? true : undefined}
          aria-describedby="checkout-comment-message"
          className="w-full min-w-0 resize-y rounded-field border border-border bg-bg px-3 py-2.5 text-body text-text transition-colors placeholder:text-text-muted focus:border-link focus:outline-none aria-invalid:border-danger lg:text-body-lg"
          {...register('comment')}
        />
        <FieldMessage
          id="checkout-comment-message"
          error={error}
          hint={`До ${String(ORDER_COMMENT_MAX_LENGTH)} символов`}
        />
      </div>
    </section>
  );
}
