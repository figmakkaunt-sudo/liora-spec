/**
 * Security-заголовки всех ответов (TECH.md §9, «рекомендуемо»): без MIME-сниффинга, без
 * встраивания сайта во фреймы, реферер — только домен для чужих сайтов, лишние API браузера
 * выключены. Подключаются в next.config.ts.
 */
export const SECURITY_HEADERS = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },
] as const;
