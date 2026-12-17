import type { MetalCode } from '@/shared/constants/catalog';

/** DTO каталога — только сериализуемые поля для UI; деньги в копейках, даты — ISO-строки. */

export type MetalDto = {
  id: number;
  code: MetalCode;
  name: string;
};

export type CategoryDto = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  hasSizes: boolean;
};

export type CollectionDto = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
};

export type ProductImageDto = {
  src: string;
  thumbSrc: string;
  alt: string;
  width: number | null;
  height: number | null;
};

export type ProductCardDto = {
  id: number;
  slug: string;
  sku: string;
  name: string;
  price: number;
  oldPrice: number | null;
  isNew: boolean;
  /** Есть ли у товара варианты с размерами — тогда в корзину только через выбор размера */
  hasSizes: boolean;
  /** Варианты с остатками: размеры для мини-выбора или единственный вариант без размера */
  variants: ProductSizeDto[];
  image: ProductImageDto | null;
  /** Второе фото — для смены при наведении */
  hoverImage: ProductImageDto | null;
};

export type ReviewDto = {
  id: number;
  productId: number | null;
  authorName: string;
  text: string;
  rating: number;
  createdAt: string;
};

/** Отзыв на странице /reviews: о товаре — с названием и ссылкой, если товар на витрине */
export type ReviewWithProductDto = ReviewDto & {
  product: { name: string; slug: string | null } | null;
};

export type ReviewsPageDto = {
  items: ReviewWithProductDto[];
  /** Средняя оценка, округлённая до десятых; null — отзывов нет */
  averageRating: number | null;
};

/** Товар в sitemap.xml: адрес и дата последней правки */
export type SitemapProductDto = { slug: string; updatedAt: string };

export type ProductSizeDto = {
  variantId: number;
  /** null — товар без размера (единственный вариант) */
  size: number | null;
  /** «16.5», «16 см» */
  label: string;
  stock: number;
};

export type ProductDetailsDto = {
  id: number;
  slug: string;
  sku: string;
  name: string;
  description: string | null;
  /** Свой текст ухода; null — показывается общий */
  careText: string | null;
  price: number;
  oldPrice: number | null;
  isNew: boolean;
  category: { slug: string; name: string };
  collection: { slug: string; name: string } | null;
  /** «Розовое золото 585»; null — у сертификатов */
  material: string | null;
  insertName: string | null;
  weightG: number | null;
  widthMm: number | null;
  images: ProductImageDto[];
  hasSizes: boolean;
  /** Заголовок блока размеров: «Размер кольца», «Размер браслета» */
  sizeTitle: string;
  variants: ProductSizeDto[];
};

/** Фильтры каталога в пределах области выдачи; цены — в рублях (как в URL). */
export type CatalogFacetsDto = {
  categories: CategoryDto[];
  collections: CollectionDto[];
  metals: MetalDto[];
  /** Пусто, если у категории нет размеров */
  sizes: { value: number; label: string }[];
  sizeTitle: string;
  priceRange: { min: number; max: number } | null;
};

export type CatalogPageDto = {
  category: CategoryDto | null;
  items: ProductCardDto[];
  total: number;
  page: number;
  pageCount: number;
  facets: CatalogFacetsDto;
};

export type CollectionCardDto = CollectionDto & {
  productCount: number;
  cover: ProductImageDto | null;
};

export type ProductPageDto = {
  product: ProductDetailsDto;
  /** До 4 товаров той же категории, сначала той же коллекции */
  similar: ProductCardDto[];
};
