import 'server-only';

export type ReviewRow = {
  id: number;
  product_id: number | null;
  author_name: string;
  text: string;
  rating: number;
  is_published: number;
  created_at: string;
};

export type Review = {
  id: number;
  /** null — отзыв о магазине */
  productId: number | null;
  authorName: string;
  text: string;
  rating: number;
  isPublished: boolean;
  createdAt: Date;
};

export type NewReview = Omit<Review, 'id' | 'createdAt'> & { createdAt?: Date };

/** Отзыв с товаром — для страницы /reviews; товара нет на витрине — slug null */
export type ReviewWithProductRow = ReviewRow & {
  product_name: string | null;
  product_slug: string | null;
  product_visible: number | null;
};

export type ReviewWithProduct = Review & {
  product: { name: string; slug: string | null } | null;
};
