import 'server-only';

import { ReviewMapper } from '@/server/modules/reviews/review.mapper';
import type { IReviewRepository } from '@/server/modules/reviews/review.repository';
import type { ReviewDto, ReviewsPageDto } from '@/shared/dto/catalog.dto';

export class ReviewService {
  constructor(private readonly reviews: IReviewRepository) {}

  /** Отзывы о магазине для главной — новые первыми. */
  listStoreReviews(limit: number): ReviewDto[] {
    return this.reviews.listStore(limit).map((review) => ReviewMapper.toDto(review));
  }

  /** Все опубликованные отзывы и средняя оценка — страница /reviews (TECH.md §4.10). */
  getReviewsPage(): ReviewsPageDto {
    const reviews = this.reviews.listPublished();
    const sum = reviews.reduce((total, review) => total + review.rating, 0);
    return {
      items: reviews.map((review) => ReviewMapper.toWithProductDto(review)),
      averageRating: reviews.length > 0 ? Math.round((sum / reviews.length) * 10) / 10 : null,
    };
  }

  /** Опубликованные отзывы о товаре — для вкладки «Отзывы». */
  listProductReviews(productId: number): ReviewDto[] {
    return this.reviews.listByProduct(productId).map((review) => ReviewMapper.toDto(review));
  }
}
