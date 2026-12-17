/** Деньги в приложении — целые копейки; рубли появляются только на границах (ввод, URL, сид). */

export function rublesToKopecks(rubles: number): number {
  if (!Number.isFinite(rubles)) throw new Error(`Некорректная сумма: ${String(rubles)}`);
  return Math.round(rubles * 100);
}

export function kopecksToRubles(kopecks: number): number {
  return kopecks / 100;
}

/**
 * Сумма из поля ввода админки («23 679,50», «23679.5», «23 679 ₽») → копейки;
 * null — не сумма (буквы, больше двух знаков после запятой, отрицательное).
 */
export function parseRublesInput(value: string): number | null {
  const normalized = value.replace(/[\s  ₽]/g, '').replace(',', '.');
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(normalized)) return null;
  return rublesToKopecks(Number(normalized));
}

/** Копейки → значение поля ввода: «23679», «23679.50». */
export function formatRublesInput(kopecks: number): string {
  return kopecks % 100 === 0 ? String(kopecks / 100) : (kopecks / 100).toFixed(2);
}
