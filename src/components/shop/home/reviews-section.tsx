import { OvalButton } from '@/components/common/oval-button';
import { ScriptHeading } from '@/components/common/script-heading';
import { ReviewsSlider } from '@/components/shop/home/reviews-slider';
import type { ReviewDto } from '@/shared/dto/catalog.dto';

const DESKTOP_REVIEWS = 2;

/** Отзывы (TECH.md §4.2.5): два на desktop, слайдер на mobile; «Посмотреть все» → /reviews. */
export function ReviewsSection({ reviews }: { reviews: readonly ReviewDto[] }) {
  if (reviews.length === 0) return null;

  return (
    <section aria-labelledby="home-reviews" className="container-shop">
      <ScriptHeading id="home-reviews">Отзывы</ScriptHeading>

      <div className="mt-8 hidden items-end gap-12 lg:mt-10 lg:grid lg:grid-cols-[1fr_1fr_auto]">
        {reviews.slice(0, DESKTOP_REVIEWS).map((review) => (
          <figure key={review.id} className="flex flex-col gap-4">
            <blockquote>
              <p>{review.text}</p>
            </blockquote>
            <figcaption className="text-caption">{review.authorName}</figcaption>
          </figure>
        ))}
        <OvalButton href="/reviews">Посмотреть все</OvalButton>
      </div>

      <div className="mt-6 flex flex-col items-center gap-8 lg:hidden">
        <ReviewsSlider reviews={reviews} />
        <OvalButton href="/reviews">Посмотреть все</OvalButton>
      </div>
    </section>
  );
}
