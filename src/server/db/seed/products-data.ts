import 'server-only';

import type { SeedCategorySlug, SeedCollectionSlug } from '@/server/db/seed/catalog-data';
import type { MetalCode, MetalColor, Purity } from '@/shared/constants/catalog';

export type SeedMaterial = { metal: MetalCode; color: MetalColor | null; purity: Purity };

export type SeedProduct = {
  sku: string;
  name: string;
  category: SeedCategorySlug;
  collection: SeedCollectionSlug | null;
  /** null — у сертификатов */
  material: SeedMaterial | null;
  insert: string | null;
  /** Рубли — для читаемости; в БД пишутся копейки */
  priceRub: number;
  oldPriceRub: number | null;
  isNew: boolean;
  /** Явный slug, если транслит названия неудачен */
  slug?: string;
};

const YELLOW_585: SeedMaterial = { metal: 'gold', color: 'yellow', purity: 585 };
const YELLOW_750: SeedMaterial = { metal: 'gold', color: 'yellow', purity: 750 };
const WHITE_585: SeedMaterial = { metal: 'gold', color: 'white', purity: 585 };
const WHITE_750: SeedMaterial = { metal: 'gold', color: 'white', purity: 750 };
const ROSE_585: SeedMaterial = { metal: 'gold', color: 'rose', purity: 585 };
const SILVER: SeedMaterial = { metal: 'silver', color: null, purity: 925 };
const PLATINUM: SeedMaterial = { metal: 'platinum', color: null, purity: 950 };

type Row = [
  sku: string,
  name: string,
  collection: SeedCollectionSlug | null,
  material: SeedMaterial | null,
  insert: string | null,
  priceRub: number,
  oldPriceRub: number | null,
  isNew: boolean,
];

// Цены по §6.4: серебро 2 990–14 990 ₽, золото 6 990–89 990 ₽, платина и бриллианты 120–290 тыс. ₽

// prettier-ignore
const RINGS: Row[] = [
  ['LR-R1001', 'Кольцо из розового золота с сапфиром',          'jardin',     ROSE_585,   'сапфир',     23_679,  null,    true ],
  ['LR-R1002', 'Кольцо из белого золота с бриллиантом',         'classic',    WHITE_750,  'бриллиант',  128_990, null,    false],
  ['LR-R1003', 'Кольцо из белого золота с фианитами',           'minimalism', WHITE_585,  'фианит',     18_579,  23_999,  false],
  ['LR-R1004', 'Кольцо из жёлтого золота с рубином',            'jardin',     YELLOW_585, 'рубин',      34_590,  null,    false],
  ['LR-R1005', 'Кольцо из серебра с фианитом',                  'minimalism', SILVER,     'фианит',     4_990,   5_990,   false],
  ['LR-R1006', 'Обручальное кольцо из жёлтого золота',          'classic',    YELLOW_585, null,         15_990,  null,    false],
  ['LR-R1007', 'Обручальное кольцо из платины',                 'classic',    PLATINUM,   null,         124_990, null,    false],
  ['LR-R1008', 'Кольцо из платины с бриллиантами',              'plaza',      PLATINUM,   'бриллиант',  189_259, 210_000, false],
  ['LR-R1009', 'Кольцо из серебра с голубым топазом',           'zodiac',     SILVER,     'топаз',      6_990,   null,    true ],
  ['LR-R1010', 'Кольцо из розового золота с морганитом',        'jardin',     ROSE_585,   'морганит',   41_290,  null,    false],
  ['LR-R1011', 'Кольцо-печатка из серебра «Скорпион»',          'zodiac',     SILVER,     null,         8_490,   null,    false],
  ['LR-R1012', 'Кольцо из жёлтого золота с изумрудом',          'plaza',      YELLOW_750, 'изумруд',    76_900,  null,    false],
  ['LR-R1013', 'Кольцо из белого золота с аметистом',           'zodiac',     WHITE_585,  'аметист',    29_129,  null,    true ],
  ['LR-R1014', 'Кольцо из серебра с жемчугом',                  'classic',    SILVER,     'жемчуг',     5_490,   null,    false],
  ['LR-R1015', 'Тонкое кольцо из розового золота',              'minimalism', ROSE_585,   null,         9_990,   null,    true ],
  ['LR-R1016', 'Кольцо-дорожка из белого золота с бриллиантами','plaza',      WHITE_750,  'бриллиант',  145_900, null,    false],
];

// prettier-ignore
const EARRINGS: Row[] = [
  ['LR-E2001', 'Серьги из белого золота с фианитами',           'classic',    WHITE_585,  'фианит',     14_590,  null,    false],
  ['LR-E2002', 'Серьги-пусеты из жёлтого золота с бриллиантами','minimalism', YELLOW_750, 'бриллиант',  132_500, null,    false],
  ['LR-E2003', 'Серьги из серебра с жемчугом',                  'classic',    SILVER,     'жемчуг',     6_290,   null,    true ],
  ['LR-E2004', 'Серьги-кольца из розового золота',              'minimalism', ROSE_585,   null,         12_890,  15_490,  false],
  ['LR-E2005', 'Серьги из серебра «Созвездие» с фианитами',     'zodiac',     SILVER,     'фианит',     7_990,   null,    false],
  ['LR-E2006', 'Серьги из белого золота с сапфирами',           'jardin',     WHITE_585,  'сапфир',     48_790,  null,    false],
  ['LR-E2007', 'Серьги-продевки из серебра',                    'minimalism', SILVER,     null,         3_490,   null,    false],
  ['LR-E2008', 'Серьги из жёлтого золота с изумрудами',         'plaza',      YELLOW_585, 'изумруд',    56_400,  null,    false],
  ['LR-E2009', 'Серьги из платины с бриллиантами',              'plaza',      PLATINUM,   'бриллиант',  268_000, null,    false],
  ['LR-E2010', 'Серьги из розового золота с топазами',          'jardin',     ROSE_585,   'топаз',      27_350,  null,    true ],
];

// prettier-ignore
const BRACELETS: Row[] = [
  ['LR-B3001', 'Браслет из жёлтого золота с якорным плетением', 'classic',    YELLOW_585, null,         38_900,  null,    false],
  ['LR-B3002', 'Браслет из серебра с фианитами',                'minimalism', SILVER,     'фианит',     8_990,   10_990,  false],
  ['LR-B3003', 'Браслет из розового золота с сапфирами',        'jardin',     ROSE_585,   'сапфир',     62_300,  null,    true ],
  ['LR-B3004', 'Браслет из серебра «Знаки зодиака»',            'zodiac',     SILVER,     null,         5_990,   null,    false],
  ['LR-B3005', 'Браслет-цепочка из белого золота',              'minimalism', WHITE_585,  null,         21_490,  null,    false],
  ['LR-B3006', 'Браслет из платины с бриллиантами',             'plaza',      PLATINUM,   'бриллиант',  289_990, null,    false],
];

// prettier-ignore
const NECKLACES: Row[] = [
  ['LR-N4001', 'Колье из белого золота с бриллиантом',          'classic',    WHITE_750,  'бриллиант',  156_700, null,    false],
  ['LR-N4002', 'Колье «Сердце» из серебра с фианитами',         'minimalism', SILVER,     'фианит',     4_590,   null,    true ],
  ['LR-N4003', 'Колье из жёлтого золота с жемчугом',            'classic',    YELLOW_585, 'жемчуг',     31_900,  36_900,  false],
  ['LR-N4004', 'Колье «Луна» из серебра',                       'zodiac',     SILVER,     null,         3_990,   null,    false],
  ['LR-N4005', 'Колье из розового золота с морганитом',         'jardin',     ROSE_585,   'морганит',   44_590,  null,    false],
  ['LR-N4006', 'Колье из белого золота с изумрудами',           'plaza',      WHITE_585,  'изумруд',    87_990,  null,    false],
];

// prettier-ignore
const CERTIFICATES: Row[] = [
  ['LR-C5001', 'Подарочный сертификат на 5 000 ₽',              null,         null,       null,         5_000,   null,    false],
  ['LR-C5002', 'Подарочный сертификат на 10 000 ₽',             null,         null,       null,         10_000,  null,    false],
];

const EXPLICIT_SLUGS: Readonly<Record<string, string>> = {
  'LR-C5001': 'podarochnyy-sertifikat-5000',
  'LR-C5002': 'podarochnyy-sertifikat-10000',
};

function toSeedProducts(category: SeedCategorySlug, rows: readonly Row[]): SeedProduct[] {
  return rows.map(([sku, name, collection, material, insert, priceRub, oldPriceRub, isNew]) => {
    const slug = EXPLICIT_SLUGS[sku];
    return {
      sku,
      name,
      category,
      collection,
      material,
      insert,
      priceRub,
      oldPriceRub,
      isNew,
      ...(slug && { slug }),
    };
  });
}

/** ≈ 40 товаров: кольца 16, серьги 10, браслеты 6, колье 6, сертификаты 2 (TECH.md §6.4). */
export const SEED_PRODUCTS: readonly SeedProduct[] = [
  ...toSeedProducts('rings', RINGS),
  ...toSeedProducts('earrings', EARRINGS),
  ...toSeedProducts('bracelets', BRACELETS),
  ...toSeedProducts('necklaces', NECKLACES),
  ...toSeedProducts('certificates', CERTIFICATES),
];
