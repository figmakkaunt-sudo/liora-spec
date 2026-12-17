/**
 * Справочники доставки (TECH.md §4.7): ~15 крупных городов РФ и пункты выдачи СДЭК.
 * Статические данные макета — без интеграции с API СДЭК (TECH.md §1.4). Адреса вымышленные.
 */

export const CITY_NAMES = [
  'Москва',
  'Санкт-Петербург',
  'Новосибирск',
  'Екатеринбург',
  'Казань',
  'Нижний Новгород',
  'Красноярск',
  'Челябинск',
  'Самара',
  'Уфа',
  'Ростов-на-Дону',
  'Краснодар',
  'Омск',
  'Воронеж',
  'Пермь',
] as const;
export type CityName = (typeof CITY_NAMES)[number];

export type PickupPoint = {
  /** Уникален во всём справочнике */
  id: string;
  address: string;
};

export const CDEK_PICKUP_POINTS: Readonly<Record<CityName, readonly PickupPoint[]>> = {
  Москва: [
    { id: 'msk-01', address: 'ул. Тверская, 7' },
    { id: 'msk-02', address: 'Ленинский проспект, 32' },
    { id: 'msk-03', address: 'ул. Профсоюзная, 56' },
    { id: 'msk-04', address: 'ул. Бауманская, 11' },
  ],
  'Санкт-Петербург': [
    { id: 'spb-01', address: 'Невский проспект, 88' },
    { id: 'spb-02', address: 'Московский проспект, 140' },
    { id: 'spb-03', address: 'ул. Савушкина, 21' },
  ],
  Новосибирск: [
    { id: 'nsk-01', address: 'Красный проспект, 25' },
    { id: 'nsk-02', address: 'ул. Ватутина, 14' },
  ],
  Екатеринбург: [
    { id: 'ekb-01', address: 'ул. Малышева, 51' },
    { id: 'ekb-02', address: 'ул. 8 Марта, 46' },
    { id: 'ekb-03', address: 'ул. Белинского, 108' },
  ],
  Казань: [
    { id: 'kzn-01', address: 'ул. Баумана, 44' },
    { id: 'kzn-02', address: 'проспект Победы, 91' },
  ],
  'Нижний Новгород': [
    { id: 'nnv-01', address: 'ул. Большая Покровская, 18' },
    { id: 'nnv-02', address: 'проспект Гагарина, 35' },
  ],
  Красноярск: [
    { id: 'krs-01', address: 'проспект Мира, 30' },
    { id: 'krs-02', address: 'ул. Партизана Железняка, 23' },
  ],
  Челябинск: [
    { id: 'chl-01', address: 'проспект Ленина, 64' },
    { id: 'chl-02', address: 'ул. Кирова, 104' },
  ],
  Самара: [
    { id: 'smr-01', address: 'ул. Ленинградская, 33' },
    { id: 'smr-02', address: 'Московское шоссе, 81' },
  ],
  Уфа: [
    { id: 'ufa-01', address: 'проспект Октября, 4' },
    { id: 'ufa-02', address: 'ул. Ленина, 70' },
  ],
  'Ростов-на-Дону': [
    { id: 'rnd-01', address: 'ул. Большая Садовая, 46' },
    { id: 'rnd-02', address: 'проспект Стачки, 25' },
    { id: 'rnd-03', address: 'ул. Малиновского, 3' },
  ],
  Краснодар: [
    { id: 'krd-01', address: 'ул. Красная, 120' },
    { id: 'krd-02', address: 'ул. Северная, 324' },
  ],
  Омск: [
    { id: 'oms-01', address: 'ул. Ленина, 22' },
    { id: 'oms-02', address: 'проспект Карла Маркса, 41' },
  ],
  Воронеж: [
    { id: 'vrn-01', address: 'проспект Революции, 33' },
    { id: 'vrn-02', address: 'ул. Плехановская, 22' },
  ],
  Пермь: [
    { id: 'prm-01', address: 'ул. Ленина, 60' },
    { id: 'prm-02', address: 'Комсомольский проспект, 34' },
  ],
};

export function isCityName(value: string): value is CityName {
  return (CITY_NAMES as readonly string[]).includes(value);
}

/** Пункт выдачи по id — только среди пунктов указанного города. */
export function findPickupPoint(city: string, pointId: string): PickupPoint | null {
  if (!isCityName(city)) return null;
  return CDEK_PICKUP_POINTS[city].find((point) => point.id === pointId) ?? null;
}

export function pickupPointsOf(city: string): readonly PickupPoint[] {
  return isCityName(city) ? CDEK_PICKUP_POINTS[city] : [];
}
