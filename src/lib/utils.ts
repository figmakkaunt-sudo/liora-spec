import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Токены из globals.css: без регистрации tailwind-merge считает `text-section` цветом
// и выбрасывает его при слиянии с `text-text`.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'hero',
        'hero-lg',
        'section',
        'section-lg',
        'title',
        'title-lg',
        'price',
        'price-lg',
        'body',
        'body-lg',
        'caption',
        'menu',
        'logo',
        'logo-lg',
        'logo-sub',
        'logo-sub-lg',
        'badge',
        'initial',
        'initial-hero',
        'giant',
      ],
      radius: ['field', 'card-arch', 'pill'],
      shadow: ['dropdown'],
      font: ['script', 'display', 'body'],
      container: ['shop'],
      spacing: ['section', 'section-lg'],
      animate: ['spin-slow'],
    },
  },
});

/** Объединяет классы Tailwind с разрешением конфликтов. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
