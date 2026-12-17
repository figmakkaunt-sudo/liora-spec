'use client';

import dynamic from 'next/dynamic';

/**
 * Меню ЛК вошедшего пользователя — отдельным чанком (Radix DropdownMenu + floating-ui, ~18 КБ
 * gzip). Импортируй шапка его напрямую, Next грузил бы этот код всем, включая гостей:
 * клиентские компоненты одного layout попадают в общие чанки. Сервер рендерит меню как обычно.
 */
export const AccountMenu = dynamic(() =>
  import('@/components/shop/account-menu').then((module) => module.AccountMenu),
);
