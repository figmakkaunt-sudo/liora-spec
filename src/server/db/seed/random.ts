import 'server-only';

/** FNV-1a: устойчивое зерно из строки (артикула), чтобы сид был воспроизводимым. */
export function hashString(value: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export type SeededRandom = {
  /** Число в [0, 1) */
  next(): number;
  /** Целое в [min, max] включительно */
  int(min: number, max: number): number;
  /** Дробное в [min, max) с округлением до digits знаков */
  float(min: number, max: number, digits: number): number;
  /** count случайных элементов без повторов, в исходном порядке */
  sample<T>(items: readonly T[], count: number): T[];
};

/** Детерминированный генератор mulberry32. */
export function createRandom(seed: number): SeededRandom {
  let state = seed >>> 0;

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    next,
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    float: (min, max, digits) => Number((min + next() * (max - min)).toFixed(digits)),
    sample: (items, count) => {
      const indexes = items.map((_, index) => index);
      for (let i = indexes.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [indexes[i], indexes[j]] = [indexes[j] ?? i, indexes[i] ?? j];
      }
      return indexes
        .slice(0, count)
        .sort((a, b) => a - b)
        .flatMap((index) => {
          const item = items[index];
          return item === undefined ? [] : [item];
        });
    },
  };
}
