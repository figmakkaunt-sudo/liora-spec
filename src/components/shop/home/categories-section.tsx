import Image from 'next/image';
import Link from 'next/link';

import { ImagePlaceholder } from '@/components/common/image-placeholder';
import { ScriptHeading } from '@/components/common/script-heading';
import { cn } from '@/lib/utils';
import type { CategoryDto } from '@/shared/dto/catalog.dto';

/**
 * Карточки категорий (TECH.md §4.2.2): 4 в ряд со сдвигом на desktop и планшете,
 * 2 колонки со сдвигом на mobile.
 */
export function CategoriesSection({ categories }: { categories: readonly CategoryDto[] }) {
  return (
    <section aria-labelledby="home-categories" className="container-shop">
      <ScriptHeading id="home-categories">Категории</ScriptHeading>
      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 lg:mt-12 lg:gap-x-8">
        {categories.map((category, index) => {
          // как на макете: у чётных карточек подпись сверху и сдвиг вниз
          const shifted = index % 2 === 1;
          return (
            <li key={category.id} className={cn(shifted && 'mt-10 lg:mt-12')}>
              <Link
                href={`/catalog/${category.slug}`}
                className={cn('group flex gap-3', shifted ? 'flex-col-reverse' : 'flex-col')}
              >
                <span className="relative block aspect-square overflow-hidden border border-border bg-surface-muted">
                  {category.imageUrl ? (
                    <Image
                      src={category.imageUrl}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 270px, (min-width: 768px) 25vw, 45vw"
                      className="object-cover transition-transform duration-400 ease-out group-hover:scale-104"
                    />
                  ) : (
                    <ImagePlaceholder label={category.name} />
                  )}
                </span>
                <span className="text-body group-hover:text-link">{category.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
