import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

type OvalButtonBaseProps = {
  children: ReactNode;
  className?: string;
};

type OvalLinkProps = OvalButtonBaseProps &
  Omit<ComponentProps<typeof Link>, 'className' | 'children' | 'href'> & { href: string };

type OvalNativeButtonProps = OvalButtonBaseProps &
  Omit<ComponentProps<'button'>, 'className' | 'children'> & { href?: never };

export type OvalButtonProps = OvalLinkProps | OvalNativeButtonProps;

const ROOT_CLASSES =
  'group inline-flex items-center text-body font-normal text-text outline-none lg:text-body-lg disabled:pointer-events-none disabled:opacity-50';

/** Главная CTA витрины: овал с тонкой обводкой и линией-стрелкой, заходящей на него слева. */
export function OvalButton(props: OvalButtonProps) {
  if (props.href !== undefined) {
    const { href, className, children, ...linkProps } = props;
    return (
      <Link href={href} className={cn(ROOT_CLASSES, className)} {...linkProps}>
        <OvalButtonContent>{children}</OvalButtonContent>
      </Link>
    );
  }

  const { className, children, type = 'button', ...buttonProps } = props;
  return (
    <button type={type} className={cn(ROOT_CLASSES, className)} {...buttonProps}>
      <OvalButtonContent>{children}</OvalButtonContent>
    </button>
  );
}

function OvalButtonContent({ children }: { children: ReactNode }) {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 72 12"
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        className="relative z-10 -mr-6 h-3 w-18 shrink-0"
      >
        <path d="M0 6h70M63.5 1.5 70 6l-6.5 4.5" />
      </svg>
      <span className="inline-flex h-12 min-w-36 items-center justify-center rounded-pill border border-accent px-8 transition-colors duration-300 ease-out group-hover:bg-accent-soft group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 lg:h-14 lg:min-w-44 lg:px-10">
        {children}
      </span>
    </>
  );
}
