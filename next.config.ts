import type { NextConfig } from 'next';

import { SECURITY_HEADERS } from './src/shared/constants/security-headers';

const nextConfig: NextConfig = {
  // Нативные модули не бандлятся, а подключаются из node_modules на сервере
  serverExternalPackages: ['better-sqlite3', 'sharp', 'argon2'],
  // Служебные файлы Next.js для агентов отключены.
  agentRules: false,
  // Заголовок X-Powered-By: Next.js выдаёт стек сервера — не нужен
  poweredByHeader: false,
  headers: () => Promise.resolve([{ source: '/:path*', headers: [...SECURITY_HEADERS] }]),
  experimental: {
    // Витрина: первый заход важнее повторного — меньше, но крупнее чанки. Каждый запрос на
    // медленной сети стоит RTT; с умолчаниями главная грузила ~20 скриптов, сейчас ~11 (этап 10)
    turbopackChunking: {
      firstPageLoadPriority: 1,
      requestCost: 500_000,
      minChunkSize: 200_000,
      maxChunkCountPerGroup: 6,
    },
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
