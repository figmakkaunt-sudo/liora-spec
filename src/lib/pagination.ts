export type PageItem = number | 'gap-start' | 'gap-end';

const MAX_PLAIN_PAGES = 7;

/**
 * Номера страниц для пагинации: все, если их немного, иначе первая, последняя
 * и соседи текущей с пропусками: 1 … 4 5 6 … 12.
 */
export function getPageItems(current: number, total: number): PageItem[] {
  if (total <= MAX_PLAIN_PAGES) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, 'gap-end', total];
  }
  if (current >= total - 3) {
    return [1, 'gap-start', total - 4, total - 3, total - 2, total - 1, total];
  }
  return [1, 'gap-start', current - 1, current, current + 1, 'gap-end', total];
}

type SearchParamValue = string | string[] | undefined;

/** Ссылка на страницу с сохранением остальных параметров (фильтров, сортировки). */
export function buildPageHref(
  pathname: string,
  searchParams: Readonly<Record<string, SearchParamValue>>,
  page: number,
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (key === 'page' || value === undefined) continue;
    for (const item of Array.isArray(value) ? value : [value]) params.append(key, item);
  }
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
