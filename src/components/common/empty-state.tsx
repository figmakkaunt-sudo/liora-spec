import type { ReactNode } from 'react';

import { ScriptHeading } from '@/components/common/script-heading';
import { cn } from '@/lib/utils';

type EmptyStateProps = {
  title: string;
  description?: string;
  /** Иконка lucide со strokeWidth 1.25 */
  icon?: ReactNode;
  /** Обычно OvalButton: «В каталог» */
  action?: ReactNode;
  className?: string;
};

export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-5 py-section text-center lg:py-section-lg',
        className,
      )}
    >
      {icon && <div className="text-accent-strong [&_svg]:size-10">{icon}</div>}
      <ScriptHeading as="h2" size="title">
        {title}
      </ScriptHeading>
      {description && <p className="max-w-md text-text-muted">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
