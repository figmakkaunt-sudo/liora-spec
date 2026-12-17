/**
 * Фото интерфейса витрины (docs/image-prompts.md, приоритеты 1 и 2). Лежат в public/images;
 * размеры под экран подбирает next/image. Места, для которых фото ещё нет, показывают
 * плейсхолдеры той же формы.
 */
export const SITE_PHOTOS = {
  heroMain: {
    src: '/images/home/hero-main.webp',
    alt: 'Золотая серьга-кольцо с подвеской и тонкая цепочка, у лица — белые пионы',
  },
  heroHands: {
    src: '/images/home/hero-hands.webp',
    alt: 'Руки с тонкими золотыми кольцами и браслетом-цепочкой',
  },
  newArrivals: {
    src: '/images/home/new-arrivals.webp',
    alt: 'Колье из розового золота с морганитом и тонкое кольцо с камнем',
  },
  founder: {
    src: '/images/home/founder.webp',
    alt: 'Алина Лиорова, основательница LIORA',
  },
  aboutStillLife: {
    src: '/images/home/about-still-life.webp',
    alt: 'Золотое кольцо с фактурной поверхностью на мраморе, рядом сухоцветы',
  },
  /** «Наш Instagram» на главной — 4 квадрата (2.1–2.4) */
  instagram: [
    {
      src: '/images/home/instagram-1.webp',
      alt: 'Рука с тонкими кольцами из жёлтого и розового золота на шёлке, рядом лепестки пиона',
    },
    {
      src: '/images/home/instagram-2.webp',
      alt: 'Жемчужные серьги-пусеты на ладонях',
    },
    {
      src: '/images/home/instagram-3.webp',
      alt: 'Золотые кольца и серебряная подвеска-полумесяц среди ракушек и камней',
    },
    {
      src: '/images/home/instagram-4.webp',
      alt: 'Серьга-кольцо, пусет с камнем и серьга-веточка на ухе',
    },
  ],
  /** Секция «Бутик» на странице «О нас» (2.5) */
  boutique: {
    src: '/images/about/boutique.webp',
    alt: 'Бутик LIORA: витрины с украшениями, арочное зеркало и кресло у окна',
  },
} as const;

/**
 * Превью ссылки в мессенджерах и соцсетях (2.6) для страниц без своего фото. JPEG 1200 × 630:
 * WebP понимают не все площадки. Относительный путь дополняет metadataBase (APP_URL).
 */
export const DEFAULT_OG_IMAGE = {
  url: '/images/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Украшения LIORA на шёлке: кольцо, жемчужные серьги и подвеска, вокруг пионы',
} as const;
