import 'server-only';

import { BRACELET_SIZES, RING_SIZES, type MetalCode } from '@/shared/constants/catalog';

/** Справочники сида (TECH.md §2.2, §6.4). Ключи — естественные: код металла, slug. */

export const SEED_METALS: readonly { code: MetalCode; name: string; sortOrder: number }[] = [
  { code: 'gold', name: 'Золото', sortOrder: 1 },
  { code: 'silver', name: 'Серебро', sortOrder: 2 },
  { code: 'platinum', name: 'Платина', sortOrder: 3 },
];

export type SeedCategorySlug = 'earrings' | 'rings' | 'bracelets' | 'necklaces' | 'certificates';

export type SeedCategory = {
  slug: SeedCategorySlug;
  /** Во множественном числе, как в меню; печатается и на плейсхолдерах */
  name: string;
  description: string;
  sortOrder: number;
  /** Размерная сетка и сколько размеров получает товар; null — один вариант без размера */
  sizes: { values: readonly number[]; min: number; max: number } | null;
};

export const SEED_CATEGORIES: readonly SeedCategory[] = [
  {
    slug: 'earrings',
    name: 'Серьги',
    description: 'Пусеты, кольца и подвесные серьги из золота, серебра и платины',
    sortOrder: 1,
    sizes: null,
  },
  {
    slug: 'rings',
    name: 'Кольца',
    description: 'Помолвочные, обручальные и коктейльные кольца с камнями и без',
    sortOrder: 2,
    sizes: { values: RING_SIZES, min: 4, max: 7 },
  },
  {
    slug: 'bracelets',
    name: 'Браслеты',
    description: 'Цепочки и жёсткие браслеты: размер — обхват запястья, 16–20 см',
    sortOrder: 3,
    // уточнение §6.4: браслеты с размерами, как у категории (решение заказчика)
    sizes: { values: BRACELET_SIZES, min: 3, max: 5 },
  },
  {
    slug: 'necklaces',
    name: 'Колье',
    description: 'Колье и подвески на цепочке — от минималистичных до вечерних',
    sortOrder: 4,
    sizes: null,
  },
  {
    slug: 'certificates',
    name: 'Сертификаты',
    description: 'Подарочные сертификаты LIORA — когда хочется, чтобы выбор остался за ней',
    sortOrder: 5,
    sizes: null,
  },
];

export type SeedCollectionSlug = 'classic' | 'minimalism' | 'zodiac' | 'jardin' | 'plaza';

export const SEED_COLLECTIONS: readonly {
  slug: SeedCollectionSlug;
  name: string;
  description: string;
  sortOrder: number;
}[] = [
  {
    slug: 'classic',
    name: 'Классика',
    description: 'Вневременные формы, которые носят годами',
    sortOrder: 1,
  },
  {
    slug: 'minimalism',
    name: 'Минимализм',
    description: 'Тонкие линии для каждого дня',
    sortOrder: 2,
  },
  {
    slug: 'zodiac',
    name: 'Зодиак',
    description: 'Созвездия и знаки — украшения со смыслом',
    sortOrder: 3,
  },
  {
    slug: 'jardin',
    name: 'Жардин',
    description: 'Цветочные мотивы и мягкие оттенки камней',
    sortOrder: 4,
  },
  {
    slug: 'plaza',
    name: 'Плаза',
    description: 'Выразительные вечерние украшения',
    sortOrder: 5,
  },
];
