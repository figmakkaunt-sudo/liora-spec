import { ArchImage } from '@/components/common/arch-image';
import { OvalButton } from '@/components/common/oval-button';
import { ScriptHeading } from '@/components/common/script-heading';
import { ProductCard } from '@/components/shop/product-card';
import { cn } from '@/lib/utils';
import { SITE_PHOTOS } from '@/shared/constants/site-photos';
import type { ProductCardDto } from '@/shared/dto/catalog.dto';

/**
 * Новинки (TECH.md §4.2.3): большое арочное фото слева и сетка товаров is_new;
 * «Посмотреть все» → /new. На mobile — два товара, как на макете, на планшете — четыре в ряд.
 */
export function NewArrivalsSection({ products }: { products: readonly ProductCardDto[] }) {
  if (products.length === 0) return null;

  return (
    <section aria-labelledby="home-new" className="container-shop">
      <ScriptHeading id="home-new">Новинки</ScriptHeading>
      <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-2 lg:gap-10">
        <ArchImage
          src={SITE_PHOTOS.newArrivals.src}
          alt={SITE_PHOTOS.newArrivals.alt}
          sizes="(min-width: 1024px) 560px, 0px"
          outline="none"
          placeholderTone="warm"
          className="hidden aspect-4/5 w-full lg:block"
        />
        <ul className="grid grid-cols-2 items-start gap-3 md:grid-cols-4 lg:grid-cols-2 lg:gap-6 lg:self-center">
          {products.map((product, index) => (
            <li
              key={product.id}
              className={cn(index >= 2 && 'hidden md:block', index % 2 === 1 && 'lg:mt-12')}
            >
              <ProductCard
                product={product}
                variant="rect"
                imageSizes="(min-width: 1024px) 260px, (min-width: 768px) 25vw, 45vw"
              />
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-10 flex justify-center lg:mt-14">
        <OvalButton href="/new">Посмотреть все</OvalButton>
      </div>
    </section>
  );
}
