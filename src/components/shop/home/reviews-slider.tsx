'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

import { ICON_BUTTON_CLASSES } from '@/components/common/icon-button';
import type { ReviewDto } from '@/shared/dto/catalog.dto';

/** Отзывы на mobile: по одному со стрелками (TECH.md §4.2.5). */
export function ReviewsSlider({ reviews }: { reviews: readonly ReviewDto[] }) {
  const [index, setIndex] = useState(0);
  const review = reviews[index];
  if (!review) return null;

  const step = (delta: number) => {
    setIndex((current) => (current + delta + reviews.length) % reviews.length);
  };

  return (
    <div
      className="grid grid-cols-[auto_1fr_auto] items-center gap-1"
      aria-roledescription="карусель"
    >
      <button
        type="button"
        aria-label="Предыдущий отзыв"
        onClick={() => {
          step(-1);
        }}
        className={ICON_BUTTON_CLASSES}
      >
        <ChevronLeft size={20} strokeWidth={1.25} aria-hidden="true" />
      </button>
      <figure aria-live="polite" className="flex min-h-48 flex-col gap-3 px-1">
        <blockquote>
          <p>{review.text}</p>
        </blockquote>
        <figcaption className="text-caption">{review.authorName}</figcaption>
      </figure>
      <button
        type="button"
        aria-label="Следующий отзыв"
        onClick={() => {
          step(1);
        }}
        className={ICON_BUTTON_CLASSES}
      >
        <ChevronRight size={20} strokeWidth={1.25} aria-hidden="true" />
      </button>
    </div>
  );
}
