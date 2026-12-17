import 'server-only';

/**
 * Цвета писем. Почтовые клиенты не понимают CSS-переменные, поэтому значения дублируют
 * токены из globals.css; совпадение проверяет тест email-theme.test.ts.
 */
export const EMAIL_COLORS = {
  bg: '#ffffff',
  'surface-warm': '#faf4f0',
  text: '#1e1c1b',
  'text-muted': '#736b65',
  accent: '#d8b29f',
  'accent-soft': '#f3e2d9',
  link: '#8a6250',
  border: '#e7d0c3',
} as const;

/** Шрифты с запасными: веб-шрифты сайта в почте не загрузятся */
export const EMAIL_FONTS = {
  display: "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
  body: "Jost, 'Helvetica Neue', Arial, sans-serif",
} as const;

/** Экранирование пользовательских значений в HTML письма (TECH.md §9.8). */
export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
