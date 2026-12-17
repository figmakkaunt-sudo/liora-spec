import { useCallback, useState, type ComponentType } from 'react';

/**
 * Компонент из отдельного чанка, который подменяет лёгкую кнопку по первому нажатию
 * (дропдауны Radix, которые не умеют привязываться к чужой кнопке). В отличие от next/dynamic,
 * кнопка остаётся на месте, пока чанк грузится: нет мигания запасной разметки.
 * preload — для наведения и фокуса, activate — для нажатия.
 */
export function useLazyComponent<P extends object>(load: () => Promise<ComponentType<P>>) {
  const [Component, setComponent] = useState<ComponentType<P> | null>(null);

  const preload = useCallback(() => {
    // ошибку сети здесь глотаем: повторное нажатие попробует снова
    load().catch(() => undefined);
  }, [load]);

  const activate = useCallback(() => {
    load()
      .then((loaded) => {
        setComponent(() => loaded);
      })
      .catch(() => undefined);
  }, [load]);

  return { Component, preload, activate };
}
