import { notFound } from 'next/navigation';

/**
 * Любой неизвестный адрес витрины → 404 внутри её layout (шапка, подвал): корневой not-found
 * рендерится без них. Известные маршруты специфичнее и сюда не попадают.
 */
export default function MissingShopPage(): never {
  notFound();
}
