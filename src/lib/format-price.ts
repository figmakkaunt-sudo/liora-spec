const wholeRubles = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
const rublesWithKopecks = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Единственный способ показать деньги в UI (TECH.md §8.3).
 * Принимает копейки: 2367900 → «23 679 ₽», 2367950 → «23 679,50 ₽».
 * Разделители — неразрывные пробелы, чтобы сумма не переносилась.
 */
export function formatPrice(kopecks: number): string {
  const formatter = kopecks % 100 === 0 ? wholeRubles : rublesWithKopecks;
  return `${formatter.format(kopecks / 100)} ₽`;
}
