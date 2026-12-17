import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export type ScriptHeadingSize = 'hero' | 'section' | 'title';

type ScriptHeadingProps = Omit<ComponentProps<'h2'>, 'children'> & {
  as?: 'h1' | 'h2' | 'h3';
  size?: ScriptHeadingSize;
  children: string;
};

const SIZE_CLASSES: Record<ScriptHeadingSize, string> = {
  hero: 'text-hero lg:text-hero-lg',
  section: 'text-section lg:text-section-lg',
  title: 'text-title lg:text-title-lg',
};

/**
 * Заголовок с каллиграфической заглавной: «*К*атегории».
 * Скринридер читает слово целиком из sr-only копии, а не «К атегории».
 */
export function ScriptHeading({
  as: Tag = 'h2',
  size = 'section',
  children,
  className,
  ...headingProps
}: ScriptHeadingProps) {
  const [first = '', ...rest] = Array.from(children);

  return (
    <Tag
      className={cn('font-display font-normal text-text', SIZE_CLASSES[size], className)}
      {...headingProps}
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        <span
          className={cn(
            'font-script font-normal',
            size === 'hero' ? 'text-initial-hero' : 'text-initial',
          )}
        >
          {first}
        </span>
        {rest.join('')}
      </span>
    </Tag>
  );
}
