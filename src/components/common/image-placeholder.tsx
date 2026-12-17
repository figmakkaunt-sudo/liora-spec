import { cn } from '@/lib/utils';

export type PlaceholderTone = 'warm' | 'rose' | 'muted';

const TONE_CLASSES: Readonly<Record<PlaceholderTone, string>> = {
  warm: 'from-surface-warm to-surface-muted',
  rose: 'from-accent-soft to-surface-warm',
  muted: 'from-surface-muted to-accent-soft',
};

type ImagePlaceholderProps = {
  /** Описание для скринридера; без него заглушка декоративная (aria-hidden) */
  label?: string;
  tone?: PlaceholderTone;
  /** Монограмма «L» — у декоративных фото рядом друг с другом можно отключить */
  monogram?: boolean;
  className?: string;
};

/**
 * Заглушка на месте фото: мягкий градиент и монограмма «L» — в духе сид-плейсхолдеров.
 * Фото людей с макетов не используются (TECH.md §2.3).
 */
export function ImagePlaceholder({
  label,
  tone = 'warm',
  monogram = true,
  className,
}: ImagePlaceholderProps) {
  return (
    <div
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      className={cn(
        'flex size-full items-center justify-center bg-linear-to-br',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {monogram && (
        <span
          aria-hidden="true"
          className="font-script text-section text-accent lg:text-section-lg"
        >
          L
        </span>
      )}
    </div>
  );
}
