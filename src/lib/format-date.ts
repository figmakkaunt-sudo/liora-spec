// Магазин работает по московскому времени — даты не должны зависеть от пояса сервера
const LONG_DATE = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Moscow',
});

/** ISO-строка → «13 октября 2026 г.» */
export function formatDate(iso: string): string {
  return LONG_DATE.format(new Date(iso));
}

const DATE_TIME = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Moscow',
});

/** ISO-строка → «14 октября 2026 г. в 12:20» (по Москве) */
export function formatDateTime(iso: string): string {
  return DATE_TIME.format(new Date(iso));
}

const SHORT_DATE_TIME = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Moscow',
});

/** ISO-строка → «14.10.2026, 12:20» (по Москве) — для таблиц админки */
export function formatShortDateTime(iso: string): string {
  return SHORT_DATE_TIME.format(new Date(iso));
}
