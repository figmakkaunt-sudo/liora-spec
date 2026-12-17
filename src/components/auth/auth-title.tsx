import type { ReactNode } from 'react';

import { ScriptHeading } from '@/components/common/script-heading';

/** Каллиграфический заголовок карточки входа/регистрации (TECH.md §4.8) и пояснение. */
export function AuthTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col items-center gap-3 text-center">
      <ScriptHeading as="h1" size="title">
        {title}
      </ScriptHeading>
      {children && <div className="text-text-muted">{children}</div>}
    </div>
  );
}
