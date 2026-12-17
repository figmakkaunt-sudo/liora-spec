import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';
import type { SocialNetwork } from '@/shared/constants/store';

// lucide-react 1.x не содержит логотипов брендов — упрощённые линейные версии в том же стиле
const ICON_PATHS: Record<SocialNetwork, ReactNode> = {
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="3.75" />
      <circle cx="17" cy="7" r="0.6" fill="currentColor" stroke="none" />
    </>
  ),
  telegram: (
    <>
      <path d="M20.5 4.5 3.5 11.2l5.4 2 2 5.8 3-3.6 4.5 3.2 2.1-14.1Z" />
      <path d="m8.9 13.2 8.4-5.7-6.4 7" />
    </>
  ),
  vk: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <path d="M7.5 9c.4 3.6 2.3 6 5.3 6v-2.6c1 .2 1.9 1.1 2.4 2.6h1.8c-.4-1.7-1.5-2.9-2.5-3.5.9-.6 1.8-1.9 2-3.5h-1.7c-.3 1.3-1.1 2.3-2 2.6V9h-1.7v5.1c-1.1-.3-2.1-1.8-2.2-5.1H7.5Z" />
    </>
  ),
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="m10.5 9.5 4 2.5-4 2.5v-5Z" />
    </>
  ),
};

type SocialIconProps = {
  network: SocialNetwork;
  className?: string;
};

export function SocialIcon({ network, className }: SocialIconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('size-5', className)}
    >
      {ICON_PATHS[network]}
    </svg>
  );
}
