import 'server-only';

import type { Database } from 'better-sqlite3';

import { BaseRepository } from '@/server/core/base.repository';
import { ReviewMapper, type ReviewInsertRow } from '@/server/modules/reviews/review.mapper';
import type {
  NewReview,
  Review,
  ReviewRow,
  ReviewWithProduct,
  ReviewWithProductRow,
} from '@/server/modules/reviews/review.types';

export interface IReviewRepository {
  countStoreReviews(): number;
  /** Опубликованные отзывы о магазине, новые первыми */
  listStore(limit: number): Review[];
  /** Опубликованные отзывы о товаре, новые первыми */
  listByProduct(productId: number): Review[];
  /** Все опубликованные (о магазине и о товарах), новые первыми — страница /reviews */
  listPublished(): ReviewWithProduct[];
  countByProduct(productId: number): number;
  create(data: NewReview): Review;
}

function prepareStatements(db: Database) {
  return {
    countStore: db.prepare<[], { count: number }>(
      'SELECT COUNT(*) AS count FROM reviews WHERE product_id IS NULL',
    ),
    listStore: db.prepare<[number], ReviewRow>(
      `SELECT * FROM reviews WHERE product_id IS NULL AND is_published = 1
       ORDER BY created_at DESC, id DESC LIMIT ?`,
    ),
    listByProduct: db.prepare<[number], ReviewRow>(
      `SELECT * FROM reviews WHERE product_id = ? AND is_published = 1
       ORDER BY created_at DESC, id DESC`,
    ),
    listPublished: db.prepare<[], ReviewWithProductRow>(
      `SELECT r.*, p.name AS product_name, p.slug AS product_slug,
              (p.is_active = 1 AND c.is_active = 1) AS product_visible
       FROM reviews r
       LEFT JOIN products p ON p.id = r.product_id
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE r.is_published = 1
       ORDER BY r.created_at DESC, r.id DESC`,
    ),
    countByProduct: db.prepare<[number], { count: number }>(
      'SELECT COUNT(*) AS count FROM reviews WHERE product_id = ?',
    ),
    insert: db.prepare<[ReviewInsertRow], ReviewRow>(
      `INSERT INTO reviews (product_id, author_name, text, rating, is_published, created_at)
       VALUES (@product_id, @author_name, @text, @rating, @is_published,
               COALESCE(@created_at, datetime('now')))
       RETURNING *`,
    ),
  };
}

export class ReviewRepository
  extends BaseRepository<ReviewRow, Review>
  implements IReviewRepository
{
  private readonly statements: ReturnType<typeof prepareStatements>;

  constructor(db: Database) {
    super(db, 'reviews');
    this.statements = prepareStatements(db);
  }

  protected override toEntity(row: ReviewRow): Review {
    return ReviewMapper.toEntity(row);
  }

  countStoreReviews(): number {
    return this.statements.countStore.get()?.count ?? 0;
  }

  listStore(limit: number): Review[] {
    return this.mapMany(this.statements.listStore.all(limit));
  }

  listByProduct(productId: number): Review[] {
    return this.mapMany(this.statements.listByProduct.all(productId));
  }

  listPublished(): ReviewWithProduct[] {
    return this.statements.listPublished.all().map((row) => ReviewMapper.toWithProduct(row));
  }

  countByProduct(productId: number): number {
    return this.statements.countByProduct.get(productId)?.count ?? 0;
  }

  create(data: NewReview): Review {
    return this.insertedEntity(this.statements.insert.get(ReviewMapper.toInsertRow(data)));
  }
}
