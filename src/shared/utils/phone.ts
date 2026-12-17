/**
 * Телефон РФ: маска ввода «+7 (___) ___-__-__» и нормализация (решение заказчика —
 * собственная реализация, без библиотеки). Используется в ЛК и на чекауте (этап 6).
 */

const NATIONAL_LENGTH = 10;

/**
 * 10 цифр номера без кода страны. Код страны: префикс «+7» (так начинается значение
 * маски), а у 11 цифр — ведущие 7 или 8. Одна введённая «7» или «8» — это код страны.
 */
export function phoneDigits(value: string): string {
  const trimmed = value.trim();
  let digits = trimmed.replace(/\D/g, '');
  if (trimmed.startsWith('+7')) digits = digits.slice(1);
  else if (digits.length === NATIONAL_LENGTH + 1 && /^[78]/.test(digits)) digits = digits.slice(1);
  else if (digits === '7' || digits === '8') digits = '';
  return digits.slice(0, NATIONAL_LENGTH);
}

/** «999» → «+7 (999)», «9991234567» → «+7 (999) 123-45-67». */
export function formatPhoneDigits(digits: string): string {
  if (!digits) return '';
  let result = `+7 (${digits.slice(0, 3)}`;
  if (digits.length >= 3) result += ')';
  if (digits.length > 3) result += ` ${digits.slice(3, 6)}`;
  if (digits.length > 6) result += `-${digits.slice(6, 8)}`;
  if (digits.length > 8) result += `-${digits.slice(8, NATIONAL_LENGTH)}`;
  return result;
}

/**
 * Новое значение поля с маской. previous — прежнее значение: если стёрли символ маски
 * («)», «-», пробел), стирается и цифра перед ним — иначе маска вернула бы его на место.
 */
export function maskPhoneInput(raw: string, previous = ''): string {
  let digits = phoneDigits(raw);
  if (raw.length < previous.length && digits === phoneDigits(previous)) {
    digits = digits.slice(0, -1);
  }
  return formatPhoneDigits(digits);
}

/** Полный номер в едином виде или null, если цифр не 10. */
export function normalizePhone(value: string): string | null {
  const digits = phoneDigits(value);
  return digits.length === NATIONAL_LENGTH ? formatPhoneDigits(digits) : null;
}
