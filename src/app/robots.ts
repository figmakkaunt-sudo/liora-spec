import type { MetadataRoute } from 'next';
import { connection } from 'next/server';

import { getEnv } from '@/server/config/env';
import { ROBOTS_DISALLOW } from '@/shared/constants/navigation';

/** robots.txt: всё, кроме служебных разделов; адрес sitemap — из APP_URL окружения. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  // APP_URL берётся при запросе, а не при сборке: сборку можно делать с другим .env
  await connection();
  const base = getEnv().APP_URL.replace(/\/$/, '');
  return {
    rules: { userAgent: '*', allow: '/', disallow: [...ROBOTS_DISALLOW] },
    sitemap: `${base}/sitemap.xml`,
  };
}
