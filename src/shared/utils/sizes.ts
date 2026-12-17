/*
 * Таблицы размеров (/info/sizes): российский размер кольца равен внутреннему диаметру в мм,
 * размер браслета — длине в см, это обхват запястья плюс 1–2 см.
 */

/** Окружность пальца в мм для размера кольца (π · диаметр), до десятых. */
export function ringCircumferenceMm(size: number): number {
  return Math.round(size * Math.PI * 10) / 10;
}

/** Какому обхвату запястья (см) подходит браслет: размер минус 2 … минус 1 см. */
export function braceletWristRange(size: number): { from: number; to: number } {
  return { from: size - 2, to: size - 1 };
}
