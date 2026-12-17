import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Breadcrumbs } from '@/components/common/breadcrumbs';
import { Price } from '@/components/common/price';
import { ScriptHeading } from '@/components/common/script-heading';
import {
  DotList,
  ProductReviews,
  ProductSpecs,
} from '@/components/shop/product/product-info-blocks';
import { ProductGallery } from '@/components/shop/product/product-gallery';
import { ProductPurchase, type PurchaseProduct } from '@/components/shop/product/product-purchase';
import { ProductTabs, type ProductTabSection } from '@/components/shop/product/product-tabs';
import { RecentlyViewed } from '@/components/shop/product/recently-viewed';
import { ProductGrid } from '@/components/shop/product-grid';
import { pageMetadata } from '@/lib/page-metadata';
import { buildProductJsonLd, serializeJsonLd } from '@/lib/product-json-ld';
import { getEnv } from '@/server/config/env';
import { getServices } from '@/server/container';
import {
  CARE_INSTRUCTIONS,
  DELIVERY_INFO,
  PACKAGING_INFO,
  WARRANTY_INFO,
} from '@/shared/constants/product-info';
import type { ProductDetailsDto, ReviewDto } from '@/shared/dto/catalog.dto';

import { loadProductPage } from './load-product';

type ProductPageProps = PageProps<'/product/[slug]'>;

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const page = loadProductPage((await params).slug);
  if (!page) return { title: 'Товар не найден' };

  const { product } = page;
  const image = product.images[0];
  return pageMetadata({
    title: product.name,
    description:
      product.description ?? `${product.name} — ${product.category.name.toLowerCase()} LIORA`,
    path: `/product/${product.slug}`,
    images: image
      ? [{ url: image.src, width: image.width ?? undefined, height: image.height ?? undefined }]
      : [],
  });
}

const toItems = (lines: readonly string[]) => lines.map((line) => ({ key: line, content: line }));

/** В клиентский компонент — только то, что нужно для корзины и выбора размера. */
function toPurchaseProduct(product: ProductDetailsDto): PurchaseProduct {
  return {
    id: product.id,
    slug: product.slug,
    sku: product.sku,
    name: product.name,
    price: product.price,
    oldPrice: product.oldPrice,
    imageSrc: product.images[0]?.thumbSrc ?? null,
    hasSizes: product.hasSizes,
    sizeTitle: product.sizeTitle,
    variants: product.variants,
  };
}

function buildSections(
  product: ProductDetailsDto,
  reviews: readonly ReviewDto[],
): ProductTabSection[] {
  return [
    {
      id: 'about',
      title: 'О товаре',
      content: <p className="whitespace-pre-line">{product.description ?? product.name}</p>,
    },
    { id: 'reviews', title: 'Отзывы', content: <ProductReviews reviews={reviews} /> },
    { id: 'delivery', title: 'Доставка', content: <DotList items={toItems(DELIVERY_INFO)} /> },
    { id: 'warranty', title: 'Гарантия', content: <DotList items={toItems(WARRANTY_INFO)} /> },
    {
      id: 'care',
      title: 'Уход за изделием',
      content: product.careText ? (
        <p className="whitespace-pre-line">{product.careText}</p>
      ) : (
        <div className="flex flex-col gap-3">
          <p>Основные правила ухода:</p>
          <DotList items={toItems(CARE_INSTRUCTIONS)} />
        </div>
      ),
    },
    { id: 'packaging', title: 'Упаковка', content: <DotList items={toItems(PACKAGING_INFO)} /> },
  ];
}

export default async function ProductPage({ params }: ProductPageProps) {
  const page = loadProductPage((await params).slug);
  if (!page) notFound();

  const { product, similar } = page;
  const reviews = getServices().reviews.listProductReviews(product.id);

  const jsonLd = serializeJsonLd(buildProductJsonLd(product, reviews, getEnv().APP_URL));

  return (
    <div className="container-shop pt-4 lg:pt-6">
      <script
        type="application/ld+json"
        // единственное разрешённое место (TECH.md §9.8): JSON.stringify с экранированием «<»
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <Breadcrumbs
        items={[
          { label: 'Каталог', href: '/catalog' },
          { label: product.category.name, href: `/catalog/${product.category.slug}` },
        ]}
      />

      <div className="mt-4 grid gap-8 md:grid-cols-2 lg:mt-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
        <ProductGallery images={product.images} name={product.name} />

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <ScriptHeading as="h1" size="title">
              {product.name}
            </ScriptHeading>
            <p className="text-caption text-text-muted">Артикул: {product.sku}</p>
          </div>
          <Price value={product.price} oldValue={product.oldPrice} size="page" />
          <ProductSpecs product={product} />
          <ProductPurchase product={toPurchaseProduct(product)} />
        </div>
      </div>

      <ProductTabs sections={buildSections(product, reviews)} className="mt-section lg:mt-20" />

      {similar.length > 0 && (
        <section aria-labelledby="similar-title" className="mt-section lg:mt-section-lg">
          <ScriptHeading as="h2" id="similar-title">
            Похожие товары
          </ScriptHeading>
          <ProductGrid products={similar} variant="rect" columns={4} className="mt-8 lg:mt-10" />
        </section>
      )}

      <RecentlyViewed currentProductId={product.id} />
    </div>
  );
}
