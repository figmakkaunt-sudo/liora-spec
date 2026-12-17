import 'server-only';

import { fromSqlBool, fromSqlDateTime, toSqlBool, toSqlDateTime } from '@/server/db/sql-values';
import type {
  NewReview,
  Review,
  ReviewRow,
  ReviewWithProduct,
  ReviewWithProductRow,
} from '@/server/modules/reviews/review.types';
import type { ReviewDto, ReviewWithProductDto } from '@/shared/dto/catalog.dto';

export type ReviewInsertRow = Omit<ReviewRow, 'id' | 'created_at'> & { created_at: string | null };

export const ReviewMapper = {
  toEntity(row: ReviewRow): Review {
    return {
      id: row.id,
      productId: row.product_id,
      authorName: row.author_name,
      text: row.text,
      rating: row.rating,
      isPublished: fromSqlBool(row.is_published),
      createdAt: fromSqlDateTime(row.created_at),
    };
  },

  toWithProduct(row: ReviewWithProductRow): ReviewWithProduct {
    const { product_name, product_slug, product_visible, ...review } = row;
    return {
      ...ReviewMapper.toEntity(review),
      // удалённый товар: product_id = NULL — отзыв остаётся отзывом без товара
      product:
        product_name === null
          ? null
          : { name: product_name, slug: product_visible === 1 ? product_slug : null },
    };
  },

  toInsertRow(data: NewReview): ReviewInsertRow {
    return {
      product_id: data.productId,
      author_name: data.authorName,
      text: data.text,
      rating: data.rating,
      is_published: toSqlBool(data.isPublished),
      created_at: data.createdAt ? toSqlDateTime(data.createdAt) : null,
    };
  },

  toDto(review: Review): ReviewDto {
    return {
      id: review.id,
      productId: review.productId,
      authorName: review.authorName,
      text: review.text,
      rating: review.rating,
      createdAt: review.createdAt.toISOString(),
    };
  },

  toWithProductDto(review: ReviewWithProduct): ReviewWithProductDto {
    return { ...ReviewMapper.toDto(review), product: review.product };
  },
} as const;
