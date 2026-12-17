/** id из сегмента URL (/admin/products/[id]): положительное целое, иначе null → 404. */
export function parsePositiveId(raw: string): number | null {
  if (!/^\d{1,9}$/.test(raw)) return null;
  const id = Number(raw);
  return id > 0 ? id : null;
}
