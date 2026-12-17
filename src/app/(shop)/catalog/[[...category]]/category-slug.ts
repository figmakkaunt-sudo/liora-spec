/** /catalog → null (весь каталог), /catalog/rings → 'rings', /catalog/a/b → undefined (404). */
export function categorySlugFrom(segments: string[] | undefined): string | null | undefined {
  if (!segments || segments.length === 0) return null;
  return segments.length === 1 ? segments[0] : undefined;
}
