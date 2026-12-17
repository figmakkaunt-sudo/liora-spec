import Link from 'next/link';

import { cn } from '@/lib/utils';
import { STORE } from '@/shared/constants/store';

type LogoProps = {
  align?: 'center' | 'start';
  className?: string;
};

/** Текстовый логотип: разреженное «LIORA» и подзаголовок «ювелирные украшения». */
export function Logo({ align = 'center', className }: LogoProps) {
  return (
    // имя ссылки = видимый текст + «на главную» (WCAG 2.5.3: подпись входит в доступное имя)
    <Link
      href="/"
      className={cn(
        'inline-flex flex-col gap-1 text-text',
        align === 'center' ? 'items-center' : 'items-start',
        className,
      )}
    >
      {/* отступ слева компенсирует трекинг после последней буквы — слово остаётся по центру */}
      <span
        className={cn(
          'text-logo font-light uppercase lg:text-logo-lg',
          align === 'center' && 'pl-[0.18em]',
        )}
      >
        {STORE.name}
      </span>
      <span className="font-display text-logo-sub font-medium tracking-wide lg:text-logo-sub-lg">
        {STORE.tagline}
      </span>
      <span className="sr-only">, на главную</span>
    </Link>
  );
}
