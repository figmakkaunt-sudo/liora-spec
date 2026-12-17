import 'server-only';

import type { SeedCategory, SeedCategorySlug } from '@/server/db/seed/catalog-data';
import type { SeedMaterial, SeedProduct } from '@/server/db/seed/products-data';
import type { SeededRandom } from '@/server/db/seed/random';

const METAL_GENITIVE = {
  gold: { yellow: 'жёлтого золота', white: 'белого золота', rose: 'розового золота' },
  silver: 'серебра',
  platinum: 'платины',
} as const;

/** «розового золота 585 пробы», «серебра 925 пробы» */
export function materialPhrase(material: SeedMaterial): string {
  const metal =
    material.metal === 'gold'
      ? METAL_GENITIVE.gold[material.color ?? 'yellow']
      : METAL_GENITIVE[material.metal];
  return `${metal} ${String(material.purity)} пробы`;
}

const CLOSING_LINES: Readonly<Record<SeedCategorySlug, readonly string[]>> = {
  rings: [
    'Удобная посадка и аккуратная шинка — кольцо легко носить каждый день.',
    'Кольцо одинаково хорошо смотрится соло и в сете с тонкими кольцами.',
    'Подходит и для особого повода, и для повседневного образа.',
  ],
  earrings: [
    'Надёжный замок и небольшой вес — серьги не чувствуются в течение дня.',
    'Мягко ловят свет и освежают лицо.',
    'Уместны и с офисным костюмом, и с вечерним платьем.',
  ],
  bracelets: [
    'Размер — обхват запястья; если сомневаетесь, загляните в таблицу размеров.',
    'Застёжка с контрольным колечком надёжно держит браслет.',
    'Хорош сам по себе и в комбинации с часами.',
  ],
  necklaces: [
    'Цепочка регулируется по длине: 40 и 45 см.',
    'Подвеска мягко ложится в ямку между ключицами.',
    'Деликатное украшение для открытого выреза.',
  ],
  certificates: [],
};

export function buildDescription(
  product: SeedProduct,
  collectionName: string | null,
  random: SeededRandom,
): string {
  if (!product.material) {
    return `${product.name}. Сертификат действует 12 месяцев в бутике и интернет-магазине LIORA и вручается в фирменном конверте. Его можно использовать частями.`;
  }
  const insert = product.insert ? ` со вставкой: ${product.insert}` : '';
  const collection = collectionName ? ` из коллекции «${collectionName}»` : '';
  const closing = CLOSING_LINES[product.category];
  const line = closing[random.int(0, closing.length - 1)] ?? '';
  return `Украшение${collection} выполнено из ${materialPhrase(product.material)}${insert}. ${line}`;
}

const CERTIFICATE_STOCK = 100;

type AttributeRange = { weight: [number, number]; width: [number, number] | null };

const ATTRIBUTE_RANGES: Readonly<Record<SeedCategorySlug, AttributeRange | null>> = {
  rings: { weight: [1.4, 5.8], width: [1.5, 6] },
  earrings: { weight: [1.2, 6.5], width: null },
  bracelets: { weight: [2.5, 12], width: [1.5, 5] },
  necklaces: { weight: [1.8, 9], width: null },
  certificates: null,
};

/** Вес (г) и ширина (мм) в правдоподобных для категории пределах. */
export function buildAttributes(
  category: SeedCategorySlug,
  random: SeededRandom,
): { weightG: number | null; widthMm: number | null } {
  const range = ATTRIBUTE_RANGES[category];
  if (!range) return { weightG: null, widthMm: null };
  return {
    weightG: random.float(range.weight[0], range.weight[1], 2),
    widthMm: range.width ? random.float(range.width[0], range.width[1], 1) : null,
  };
}

/** Кольца — 4–7 размеров, браслеты — 3–5, остальные — один вариант без размера (§6.4). */
export function buildVariants(
  category: SeedCategory,
  random: SeededRandom,
): { size: number | null; stock: number }[] {
  if (!category.sizes) {
    const stock = category.slug === 'certificates' ? CERTIFICATE_STOCK : random.int(1, 8);
    return [{ size: null, stock }];
  }
  const { values, min, max } = category.sizes;
  const variants = random
    .sample(values, random.int(min, max))
    .map((size) => ({ size, stock: random.int(0, 5) }));
  // часть размеров с нулевым остатком — по ТЗ, но хотя бы один размер должен быть в наличии
  const first = variants[0];
  if (first && variants.every((variant) => variant.stock === 0)) first.stock = random.int(1, 5);
  return variants;
}
