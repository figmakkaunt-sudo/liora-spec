'use client';

import { ChevronDown } from 'lucide-react';
import type { ComponentProps } from 'react';

import { useLazyComponent } from '@/hooks/use-lazy-component';
import { cn } from '@/lib/utils';
import type { CategoryDto } from '@/shared/dto/catalog.dto';

export type CategoryMenuProps = {
  categories: readonly CategoryDto[];
  activeSlug: string | null;
};

const loadDropdown = () =>
  import('@/components/shop/catalog/category-menu-dropdown').then(
    (module) => module.CategoryMenuDropdown,
  );

/** Кнопка «Категория ⌄»; и в простом виде, и как Trigger дропдауна (Radix передаёт ref и ARIA). */
export function CategoryMenuButton({ className, ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      {...props}
      className={cn('flex items-center justify-between gap-2 py-3 text-body', className)}
    >
      Категория
      <ChevronDown size={18} strokeWidth={1.25} aria-hidden="true" />
    </button>
  );
}

/**
 * «Категория ⌄» над сеткой (mobile, TECH.md §4.3.2). Radix DropdownMenu не умеет привязываться
 * к чужой кнопке, поэтому по первому нажатию кнопку заменяет дропдаун — сразу открытым;
 * его код (~18 КБ gzip) начинает грузиться при наведении или фокусе.
 */
export function CategoryMenu(props: CategoryMenuProps) {
  const { Component: Dropdown, preload, activate } = useLazyComponent(loadDropdown);

  if (Dropdown) return <Dropdown {...props} />;
  return (
    <CategoryMenuButton
      aria-haspopup="menu"
      aria-expanded={false}
      onPointerEnter={preload}
      onFocus={preload}
      onClick={activate}
    />
  );
}
