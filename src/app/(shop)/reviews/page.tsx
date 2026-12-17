import Link from 'next/link';

import { EmptyState } from '@/components/common/empty-state';
import { RatingStars } from '@/components/common/rating-stars';
import { ContentPage } from '@/components/shop/content/content-page';
import { formatDate } from '@/lib/format-date';
import { pageMetadata } from '@/lib/page-metadata';
import { pluralize } from '@/lib/pluralize';
import { getServices } from '@/server/container';
import { REVIEWS_PATH } from '@/shared/constants/navigation';

export const metadata = pageMetadata({
  title: 'Отзывы',
  description: 'Отзывы покупателей о магазине и украшениях LIORA.',
  path: REVIEWS_PATH,
});

const REVIEW_FORMS = ['отзыв', 'отзыва', 'отзывов'] as const;
const RATING = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** Отзывы (TECH.md §4.10): все опубликованные — о магазине и о товарах, новые первыми. */
export default function ReviewsPage() {
  const { items, averageRating } = getServices().reviews.getReviewsPage();

  return (
    <ContentPage
      title="Отзывы"
      lead={
        averageRating === null ? undefined : (
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-text">
            <span className="font-display text-title lg:text-title-lg">
              {RATING.format(averageRating)}
            </span>
            <RatingStars rating={averageRating} className="text-price" />
            <span className="text-text-muted">
              {items.length} {pluralize(items.length, REVIEW_FORMS)}
            </span>
          </span>
        )
      }
    >
      {items.length === 0 ? (
        <EmptyState title="Отзывов пока нет" />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {items.map((review) => (
            <li key={review.id}>
              <figure className="flex h-full flex-col gap-4 border border-border p-6 lg:p-8">
                <RatingStars rating={review.rating} />
                <blockquote className="flex-1">
                  <p>{review.text}</p>
                </blockquote>
                <figcaption className="flex flex-col gap-1 border-t border-border-subtle pt-4">
                  <span className="font-medium">{review.authorName}</span>
                  <span className="text-caption text-text-muted">
                    <time dateTime={review.createdAt}>{formatDate(review.createdAt)}</time>
                    {review.product && (
                      <>
                        {' · '}
                        {review.product.slug ? (
                          <Link
                            href={`/product/${review.product.slug}`}
                            className="text-link hover:underline"
                          >
                            {review.product.name}
                          </Link>
                        ) : (
                          review.product.name
                        )}
                      </>
                    )}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}
    </ContentPage>
  );
}
