import { cn } from '@/lib/utils';

const MAX_RATING = 5;

/** Оценка звёздами: скринридер читает «Оценка 4 из 5», сами звёзды — декоративные. */
export function RatingStars({ rating, className }: { rating: number; className?: string }) {
  const filled = Math.round(rating);
  return (
    <span className={cn('text-accent-strong', className)}>
      <span className="sr-only">
        Оценка {String(rating).replace('.', ',')} из {MAX_RATING}
      </span>
      <span aria-hidden="true">
        {'★'.repeat(filled)}
        <span className="text-border">{'★'.repeat(MAX_RATING - filled)}</span>
      </span>
    </span>
  );
}
