import type { ProductDetailsDto, ReviewDto } from '@/shared/dto/catalog.dto';
import { STORE } from '@/shared/constants/store';

/** Разметка schema.org/Product для поисковиков (TECH.md §7 «SEO»): цена в рублях, наличие, отзывы. */
export function buildProductJsonLd(
  product: ProductDetailsDto,
  reviews: readonly ReviewDto[],
  baseUrl: string,
): Record<string, unknown> {
  const base = baseUrl.replace(/\/$/, '');
  const absolute = (path: string) => (path.startsWith('http') ? path : `${base}${path}`);
  const url = absolute(`/product/${product.slug}`);
  const inStock = product.variants.some((variant) => variant.stock > 0);
  const rating =
    reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : null;

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    url,
    ...(product.description ? { description: product.description } : {}),
    image: product.images.map((image) => absolute(image.src)),
    brand: { '@type': 'Brand', name: STORE.name },
    ...(product.material ? { material: product.material } : {}),
    category: product.category.name,
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'RUB',
      // копейки → рубли с двумя знаками, как требует schema.org/price
      price: (product.price / 100).toFixed(2),
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
    ...(rating === null
      ? {}
      : {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: Math.round(rating * 10) / 10,
            reviewCount: reviews.length,
            bestRating: 5,
          },
        }),
  };
}

/**
 * JSON для <script type="application/ld+json">: «<» экранируется, чтобы текст из БД
 * (название, описание) не мог закрыть тег script (TECH.md §9.8).
 */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
