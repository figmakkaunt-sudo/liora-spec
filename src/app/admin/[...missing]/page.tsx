import { notFound } from 'next/navigation';

/** Неизвестный адрес внутри /admin → 404 админки (после проверки доступа в layout). */
export default function MissingAdminPage(): never {
  notFound();
}
