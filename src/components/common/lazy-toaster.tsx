'use client';

import { useEffect, useRef, useState, type ComponentType } from 'react';
import type { ToasterProps } from 'sonner';

import { markToasterReady, onToasterRequest, type SonnerModule } from '@/lib/toast';

// без requestIdleCallback (Safari) — просто после загрузки, с запасом
const IDLE_FALLBACK_MS = 2000;

/**
 * Toaster из отдельного чанка (см. lib/toast.ts): монтируется, когда браузер свободен после
 * загрузки страницы, или сразу, если тост понадобился раньше.
 */
export function LazyToaster(props: ToasterProps) {
  const [requested, setRequested] = useState(false);
  const [Toaster, setToaster] = useState<ComponentType<ToasterProps> | null>(null);
  const sonner = useRef<SonnerModule | null>(null);

  useEffect(() => {
    const request = () => {
      setRequested(true);
    };
    const unsubscribe = onToasterRequest(request);
    const idle = 'requestIdleCallback' in window;
    const handle = idle
      ? requestIdleCallback(request)
      : window.setTimeout(request, IDLE_FALLBACK_MS);
    return () => {
      unsubscribe();
      if (idle) cancelIdleCallback(handle);
      else window.clearTimeout(handle);
    };
  }, []);

  useEffect(() => {
    if (!requested) return;
    let cancelled = false;
    void Promise.all([import('@/components/ui/sonner'), import('sonner')]).then(([ui, loaded]) => {
      if (cancelled) return;
      sonner.current = loaded;
      setToaster(() => ui.Toaster);
    });
    return () => {
      cancelled = true;
    };
  }, [requested]);

  // эффекты детей срабатывают раньше: к этому моменту Toaster уже подписался на тосты
  useEffect(() => {
    if (Toaster && sonner.current) markToasterReady(sonner.current);
  }, [Toaster]);

  return Toaster ? <Toaster {...props} /> : null;
}
