/**
 * Цветовые токены `--color-<имя>: #hex` из CSS. Источник — `src/app/globals.css`;
 * ссылки на переменные (`var(--…)`) и сбросы (`initial`) пропускаются.
 */
export function parseColorTokens(css: string): ReadonlyMap<string, string> {
  const tokens = new Map<string, string>();
  for (const [, name, value] of css.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-f]{3,8})\s*;/gi)) {
    if (name && value && !tokens.has(name)) tokens.set(name, value.toLowerCase());
  }
  return tokens;
}

export type ContrastPair = {
  /** Имя токена без префикса `--color-` */
  readonly foreground: string;
  readonly background: string;
  readonly usage: string;
};

/**
 * Сочетания текста и фона, обязанные держать контраст WCAG AA (4.5:1).
 * Проверяются тестом `tests/design/token-contrast.test.ts` и показываются в /styleguide.
 */
export const CONTRAST_PAIRS: readonly ContrastPair[] = [
  { foreground: 'text', background: 'bg', usage: 'Основной текст' },
  { foreground: 'text', background: 'surface-muted', usage: 'Текст на сером фоне' },
  { foreground: 'text', background: 'surface-warm', usage: 'Текст на тёплой подложке' },
  { foreground: 'text-muted', background: 'bg', usage: 'Вторичный текст, артикулы, плейсхолдеры' },
  { foreground: 'text-muted', background: 'surface-muted', usage: 'Вторичный текст на сером фоне' },
  { foreground: 'text-muted', background: 'surface-warm', usage: 'Вторичный текст на подложке' },
  { foreground: 'link', background: 'bg', usage: 'Текстовые ссылки, ховер пунктов меню' },
  { foreground: 'link', background: 'surface-warm', usage: 'Ссылки на тёплой подложке' },
  { foreground: 'text', background: 'accent', usage: 'Кнопка с заливкой, выбранный размер' },
  { foreground: 'text', background: 'accent-strong', usage: 'Кнопка с заливкой при наведении' },
  { foreground: 'text', background: 'accent-soft', usage: 'Овальная кнопка при наведении' },
  { foreground: 'danger', background: 'bg', usage: 'Ошибки форм, скидка в итогах' },
];
