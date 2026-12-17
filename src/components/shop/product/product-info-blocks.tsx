import type { ReactNode } from 'react';

import { RatingStars } from '@/components/common/rating-stars';
import { formatDate } from '@/lib/format-date';
import type { ProductDetailsDto, ReviewDto } from '@/shared/dto/catalog.dto';

const NUMBER = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });

/** Маркированный список с акцентными точками, как в характеристиках на макете. */
export function DotList({ items }: { items: readonly { key: string; content: ReactNode }[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item) => (
        <li key={item.key} className="flex gap-3">
          <span aria-hidden="true" className="mt-[0.6em] size-1 shrink-0 rounded-pill bg-accent" />
          <span>{item.content}</span>
        </li>
      ))}
    </ul>
  );
}

/** Характеристики: коллекция, материал, вставка, вес, ширина (TECH.md §4.4). */
export function ProductSpecs({ product }: { product: ProductDetailsDto }) {
  const specs = [
    product.collection && ['Коллекция', `«${product.collection.name}»`],
    product.material && ['Материал', product.material],
    product.insertName && ['Вставка', product.insertName],
    product.weightG !== null && ['Вес', `${NUMBER.format(product.weightG)} г`],
    product.widthMm !== null && ['Ширина', `${NUMBER.format(product.widthMm)} мм`],
  ].filter((spec): spec is [string, string] => Array.isArray(spec));

  if (specs.length === 0) return null;
  return (
    <DotList
      items={specs.map(([label, value]) => ({
        key: label,
        content: (
          <>
            <span className="text-text-muted">{label}:</span> {value}
          </>
        ),
      }))}
    />
  );
}

export function ProductReviews({ reviews }: { reviews: readonly ReviewDto[] }) {
  if (reviews.length === 0) return <p className="text-text-muted">Отзывов пока нет</p>;

  return (
    <ul className="flex flex-col gap-6">
      {reviews.map((review) => (
        <li key={review.id} className="flex flex-col gap-1.5">
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className="font-medium">{review.authorName}</span>
            <span className="text-caption text-text-muted">{formatDate(review.createdAt)}</span>
          </p>
          <p>
            <RatingStars rating={review.rating} />
          </p>
          <p>{review.text}</p>
        </li>
      ))}
    </ul>
  );
}
