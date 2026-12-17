'use client';

import Link from 'next/link';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  CategoryMenuButton,
  type CategoryMenuProps,
} from '@/components/shop/catalog/category-menu';

/** Дропдаун категорий — отдельный чанк; монтируется по первому нажатию уже открытым. */
export function CategoryMenuDropdown({ categories, activeSlug }: CategoryMenuProps) {
  return (
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger asChild>
        <CategoryMenuButton />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-48 shadow-dropdown">
        <DropdownMenuItem asChild>
          <Link href="/catalog" aria-current={activeSlug === null ? 'page' : undefined}>
            Все украшения
          </Link>
        </DropdownMenuItem>
        {categories.map((category) => (
          <DropdownMenuItem key={category.id} asChild>
            <Link
              href={`/catalog/${category.slug}`}
              aria-current={category.slug === activeSlug ? 'page' : undefined}
              className="aria-[current=page]:font-medium"
            >
              {category.name}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
