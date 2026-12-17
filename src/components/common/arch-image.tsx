import Image from 'next/image';

import { ImagePlaceholder, type PlaceholderTone } from '@/components/common/image-placeholder';
import { cn } from '@/lib/utils';

type ArchImageProps = {
  /** Путь к фото; null — показывается плейсхолдер той же формы */
  src: string | null;
  alt: string;
  sizes: string;
  /** Для LCP-изображения (hero) */
  preload?: boolean;
  shape?: 'arch' | 'circle';
  /** Куда смещена тонкая обводка той же формы */
  outline?: 'left' | 'right' | 'none';
  /** Вид заглушки, пока фото нет */
  placeholderTone?: PlaceholderTone;
  placeholderMonogram?: boolean;
  /** Размеры и пропорции задаёт родитель: например, `aspect-3/4 w-full` */
  className?: string;
};

// rounded-t-full на элементе выше половины ширины даёт ровную арку: радиус = ширина / 2
const SHAPE_CLASSES = { arch: 'rounded-t-full', circle: 'rounded-full' } as const;
const OUTLINE_CLASSES = {
  left: '-translate-x-2.5 -translate-y-2.5',
  right: 'translate-x-2.5 -translate-y-2.5',
} as const;

export function ArchImage({
  src,
  alt,
  sizes,
  preload = false,
  shape = 'arch',
  outline = 'right',
  placeholderTone,
  placeholderMonogram,
  className,
}: ArchImageProps) {
  return (
    <div className={cn('relative', className)}>
      {outline !== 'none' && (
        <div
          aria-hidden="true"
          className={cn(
            'absolute inset-0 border border-accent',
            SHAPE_CLASSES[shape],
            OUTLINE_CLASSES[outline],
          )}
        />
      )}
      <div
        className={cn('relative size-full overflow-hidden bg-surface-muted', SHAPE_CLASSES[shape])}
      >
        {src ? (
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            preload={preload}
            fetchPriority={preload ? 'high' : undefined}
            className="object-cover"
          />
        ) : (
          <ImagePlaceholder
            label={alt}
            {...(placeholderTone && { tone: placeholderTone })}
            {...(placeholderMonogram !== undefined && { monogram: placeholderMonogram })}
          />
        )}
      </div>
    </div>
  );
}
