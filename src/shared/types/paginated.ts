/** Страница списка (TECH.md §5.2: shared/types — Paginated<T>). */
export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
};

/** Номер страницы прижимается к последней: ?page=999 показывает последнюю, а не пустую. */
export function pageWindow(page: number, total: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(page, 1), totalPages);
  return { page: current, totalPages, limit: pageSize, offset: (current - 1) * pageSize };
}
