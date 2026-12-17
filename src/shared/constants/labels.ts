import type { MetalCode, MetalColor } from '@/shared/constants/catalog';
import type {
  DeliveryMethod,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '@/shared/constants/orders';
import type { UserRole, UserStatus } from '@/shared/constants/user';
import type { CatalogSort } from '@/shared/constants/catalog';

/** Единый словарь подписей (TECH.md §8.3). */

export const METAL_LABELS: Readonly<Record<MetalCode, string>> = {
  gold: 'Золото',
  silver: 'Серебро',
  platinum: 'Платина',
};

/** Цвет золота — для выбора в форме товара */
export const METAL_COLOR_LABELS: Readonly<Record<MetalColor, string>> = {
  yellow: 'Жёлтое',
  white: 'Белое',
  rose: 'Розовое',
};

const GOLD_COLOR_LABELS: Readonly<Record<MetalColor, string>> = {
  yellow: 'Жёлтое золото',
  white: 'Белое золото',
  rose: 'Розовое золото',
};

/** «Розовое золото 585», «Серебро 925»; null — у изделий без металла. */
export function materialLabel(
  metal: MetalCode | null,
  color: MetalColor | null,
  purity: number | null,
): string | null {
  if (!metal) return null;
  const name = metal === 'gold' && color ? GOLD_COLOR_LABELS[color] : METAL_LABELS[metal];
  return purity ? `${name} ${String(purity)}` : name;
}

export const SORT_LABELS: Readonly<Record<CatalogSort, string>> = {
  default: 'По умолчанию',
  new: 'Новинки',
  popular: 'По популярности',
  price_asc: 'Цена: по возрастанию',
  price_desc: 'Цена: по убыванию',
};

/** В панели фильтра mobile сортировка по умолчанию называется «Все» (TECH.md §4.3.2). */
export const MOBILE_SORT_LABELS: Readonly<Record<CatalogSort, string>> = {
  ...SORT_LABELS,
  default: 'Все',
};

type SizeFormat = { title: string; unit: string | null };

/** Браслеты меряют в сантиметрах — решение заказчика к §6.4. */
const SIZE_FORMATS: Readonly<Record<string, SizeFormat>> = {
  rings: { title: 'Размер кольца', unit: null },
  bracelets: { title: 'Размер браслета', unit: 'см' },
};

const DEFAULT_SIZE_FORMAT: SizeFormat = { title: 'Размер', unit: null };

export function sizeTitle(categorySlug: string | null): string {
  return (categorySlug && SIZE_FORMATS[categorySlug]?.title) ?? DEFAULT_SIZE_FORMAT.title;
}

/** «16.5» для колец, «16 см» для браслетов. */
export function sizeLabel(categorySlug: string | null, size: number): string {
  const unit = categorySlug ? SIZE_FORMATS[categorySlug]?.unit : null;
  return unit ? `${String(size)} ${unit}` : String(size);
}

export const ORDER_STATUS_LABELS: Readonly<Record<OrderStatus, string>> = {
  new: 'Новый',
  confirmed: 'Подтверждён',
  assembling: 'Собирается',
  shipped: 'Отправлен',
  delivered: 'Доставлен',
  cancelled: 'Отменён',
};

export const PAYMENT_STATUS_LABELS: Readonly<Record<PaymentStatus, string>> = {
  pending: 'Не оплачен',
  paid: 'Оплачен',
  refunded: 'Возвращён',
};

/** Способы оплаты (TECH.md §4.7): название и пояснение под выбранным способом. */
export const PAYMENT_METHOD_LABELS: Readonly<
  Record<PaymentMethod, { label: string; hint: string }>
> = {
  cash_on_delivery: {
    label: 'Наличными / картой при получении',
    hint: 'Вы можете оплатить заказ при получении',
  },
  card_online: {
    label: 'Онлайн оплата',
    hint: 'После подтверждения откроется страница оплаты картой. Это демонстрация: деньги не списываются',
  },
  installment: {
    label: 'Рассрочка',
    hint: 'Менеджер свяжется для оформления рассрочки',
  },
  split: {
    label: 'Оплата частями',
    hint: '4 платежа раз в 2 недели',
  },
};

export const DELIVERY_METHOD_LABELS: Readonly<Record<DeliveryMethod, string>> = {
  cdek_pickup: 'Доставка в пункт выдачи СДЭК',
  courier: 'Курьерская доставка',
  russian_post: 'Почта России',
  store_pickup: 'Забрать из магазина',
};

export const USER_ROLE_LABELS: Readonly<Record<UserRole, string>> = {
  customer: 'Покупатель',
  admin: 'Администратор',
};

export const USER_STATUS_LABELS: Readonly<Record<UserStatus, string>> = {
  pending: 'Email не подтверждён',
  active: 'Активен',
  blocked: 'Заблокирован',
};
