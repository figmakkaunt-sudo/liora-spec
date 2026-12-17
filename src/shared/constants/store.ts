/** Реквизиты магазина для шапки, подвала и контентных страниц (TECH.md §2.1). */
export const STORE = {
  name: 'LIORA',
  tagline: 'ювелирные украшения',
  foundedYear: 2019,
  phone: '8 (800) 000-00-00',
  phoneHref: 'tel:+78000000000',
  email: 'hello@liora-jewelry.ru',
  addressLines: ['г. Москва, ул. Пятницкая, 12', '2 этаж'],
  schedule: { days: 'Каждый день', hours: '10:00–22:00' },
} as const;

export const SOCIAL_NETWORKS = ['instagram', 'telegram', 'vk', 'youtube'] as const;
export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];

/** Ссылки на соцсети — заглушки, как и Instagram-лента на главной (TECH.md §4.2). */
export const SOCIAL_LINKS: readonly { network: SocialNetwork; label: string; href: string }[] = [
  { network: 'instagram', label: 'LIORA в Instagram', href: '#' },
  { network: 'telegram', label: 'LIORA в Telegram', href: '#' },
  { network: 'vk', label: 'LIORA во ВКонтакте', href: '#' },
  { network: 'youtube', label: 'LIORA на YouTube', href: '#' },
];
