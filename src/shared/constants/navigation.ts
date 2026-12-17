export type NavLink = { readonly href: string; readonly label: string };

/** Основное меню шапки (TECH.md §4.1). */
export const MAIN_NAV: readonly NavLink[] = [
  { href: '/catalog', label: 'Каталог' },
  { href: '/new', label: 'Новинки' },
  { href: '/about', label: 'О нас' },
  { href: '/reviews', label: 'Отзывы' },
];

export const FOOTER_MENU: readonly NavLink[] = [
  { href: '/collections', label: 'Коллекции' },
  ...MAIN_NAV,
];

/** Страницы «Поддержки» /info/[slug] (TECH.md §4.10) — колонка подвала и меню раздела */
export const INFO_PAGES = [
  { slug: 'delivery', label: 'Доставка и возврат' },
  { slug: 'payment', label: 'Оплата' },
  { slug: 'faq', label: 'FAQ' },
  { slug: 'sizes', label: 'Размеры' },
  { slug: 'warranty', label: 'Гарантия' },
] as const;
export type InfoSlug = (typeof INFO_PAGES)[number]['slug'];

export function infoPath(slug: InfoSlug): string {
  return `/info/${slug}`;
}

export const FOOTER_SUPPORT: readonly NavLink[] = INFO_PAGES.map((page) => ({
  href: infoPath(page.slug),
  label: page.label,
}));

export const ABOUT_PATH = '/about';
export const REVIEWS_PATH = '/reviews';

export const PRIVACY_LINK: NavLink = { href: '/privacy', label: 'Политика конфиденциальности' };

export const ACCOUNT_LINK: NavLink = { href: '/account', label: 'Личный кабинет' };
export const LOGIN_LINK: NavLink = { href: '/auth/login', label: 'Войти' };

/** Разделы ЛК (TECH.md §4.9); «Выход» — кнопка, а не ссылка */
export const ACCOUNT_NAV: readonly NavLink[] = [
  { href: '/account', label: 'Профиль' },
  { href: '/account/orders', label: 'Мои заказы' },
  { href: '/account/password', label: 'Смена пароля' },
];
export const FAVORITES_LINK: NavLink = { href: '/favorites', label: 'Избранное' };
export const CART_LINK: NavLink = { href: '/cart', label: 'Корзина' };
export const CHECKOUT_LINK: NavLink = { href: '/checkout', label: 'Оформить заказ' };
export const CATALOG_PATH = '/catalog';
export const SEARCH_PATH = '/search';
export const ACCOUNT_ORDERS_PATH = '/account/orders';

/** Страницы заказа: номер — LR-YYYY-NNNNNN, в URL без кодирования */
export function orderSuccessPath(number: string): string {
  return `/checkout/success/${number}`;
}

export function orderPaymentPath(number: string): string {
  return `/checkout/pay/${number}`;
}

export function accountOrderPath(number: string): string {
  return `${ACCOUNT_ORDERS_PATH}/${number}`;
}

/** Меню админки (TECH.md §4.11) */
export const ADMIN_HOME_PATH = '/admin';
export const ADMIN_NAV: readonly NavLink[] = [
  { href: '/admin/products', label: 'Товары' },
  { href: '/admin/categories', label: 'Категории' },
  { href: '/admin/collections', label: 'Коллекции' },
  { href: '/admin/orders', label: 'Заказы' },
  { href: '/admin/users', label: 'Пользователи' },
];

export function adminProductPath(id: number): string {
  return `/admin/products/${String(id)}`;
}

export const ADMIN_ORDERS_PATH = '/admin/orders';
export const ADMIN_USERS_PATH = '/admin/users';

export function adminOrderPath(id: number): string {
  return `${ADMIN_ORDERS_PATH}/${String(id)}`;
}

export function adminUserPath(id: number): string {
  return `${ADMIN_USERS_PATH}/${String(id)}`;
}

/** Служебные разделы, закрытые от индексации в robots.txt (TECH.md §7 «SEO», §11.2.9) */
export const ROBOTS_DISALLOW = [
  '/admin',
  '/account',
  '/checkout',
  '/auth',
  '/api/',
  // черновики фото админки — до сохранения товара
  '/uploads/staging/',
] as const;
