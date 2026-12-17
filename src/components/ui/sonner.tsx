'use client';

import { Toaster as Sonner, type ToasterProps } from 'sonner';
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from 'lucide-react';

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      // токены бренда: --border в :root не объявлен (имя занято токеном --color-border),
      // а стили sonner перебиваются только с ! — у них селекторы по data-атрибутам
      style={
        {
          '--normal-bg': 'var(--color-bg)',
          '--normal-text': 'var(--color-text)',
          '--normal-border': 'var(--color-border)',
          '--border-radius': 'var(--radius-field)',
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: 'cn-toast font-body text-body! shadow-dropdown!',
          title: 'font-normal!',
          description: 'text-caption! text-text-muted!',
          actionButton: 'h-7! rounded-pill! px-3! font-normal!',
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
