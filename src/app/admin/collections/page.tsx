import type { Metadata } from 'next';

import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { CatalogEntityManager } from '@/components/admin/catalog-entity-manager';
import { getServices } from '@/server/container';

export const metadata: Metadata = { title: 'Коллекции' };

/** Коллекции (TECH.md §4.11.2): удаление оставляет товары в каталоге без коллекции. */
export default function AdminCollectionsPage() {
  return (
    <>
      <AdminPageHeader
        title="Коллекции"
        description="Порядок списка — порядок в фильтрах каталога и на странице коллекций"
      />
      <CatalogEntityManager kind="collection" items={getServices().adminCollections.list()} />
    </>
  );
}
