import type { ExternalToast } from 'sonner';

/*
 * Тосты без sonner в основном бандле (этап 10): библиотека и Toaster (~10 КБ gzip) грузятся,
 * когда браузер освободится после загрузки страницы, или при первом тосте, если он раньше.
 * Тост, вызванный до готовности Toaster, ждёт в очереди и показывается сразу после подписки.
 * API — подмножество toast из sonner; Toaster монтирует LazyToaster в корневом layout.
 */

type Kind = 'success' | 'info' | 'warning' | 'error';

/** Часть модуля sonner, которая нужна обёртке */
export type SonnerModule = {
  toast: Record<Kind, (message: string, data?: ExternalToast) => unknown>;
};
type Sonner = SonnerModule;
type Show = (sonner: Sonner) => void;

const pending: Show[] = [];
let sonner: Sonner | null = null;
let requestToaster: (() => void) | null = null;

function show(fn: Show): void {
  if (sonner) {
    fn(sonner);
    return;
  }
  pending.push(fn);
  requestToaster?.();
}

/** LazyToaster сообщает, как попросить его смонтировать Toaster. */
export function onToasterRequest(request: () => void): () => void {
  requestToaster = request;
  if (pending.length > 0) request();
  return () => {
    requestToaster = null;
  };
}

/** Toaster смонтирован и подписан на тосты — показываем накопившиеся. */
export function markToasterReady(loaded: Sonner): void {
  sonner = loaded;
  for (const fn of pending.splice(0)) fn(loaded);
}

export const toast = {
  success: (message: string, data?: ExternalToast) => {
    show((s) => s.toast.success(message, data));
  },
  info: (message: string, data?: ExternalToast) => {
    show((s) => s.toast.info(message, data));
  },
  warning: (message: string, data?: ExternalToast) => {
    show((s) => s.toast.warning(message, data));
  },
  error: (message: string, data?: ExternalToast) => {
    show((s) => s.toast.error(message, data));
  },
};
