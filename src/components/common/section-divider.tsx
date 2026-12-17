import { cn } from '@/lib/utils';

type SectionDividerProps = {
  /** line — тонкая линия между блоками; dots — декоративное «· · ·» под названием товара */
  variant?: 'line' | 'dots';
  className?: string;
};

export function SectionDivider({ variant = 'line', className }: SectionDividerProps) {
  if (variant === 'dots') {
    // точки — фигуры, а не текст: светлый акцент — декор, контраст текста к нему не применяется
    return (
      <div aria-hidden="true" className={cn('flex justify-center gap-1.5', className)}>
        {[0, 1, 2].map((dot) => (
          <span key={dot} className="size-0.75 rounded-pill bg-accent" />
        ))}
      </div>
    );
  }
  return <hr className={cn('h-px border-0 bg-border', className)} />;
}
