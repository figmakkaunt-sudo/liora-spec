import type { Metadata } from 'next';

import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { CatalogEntityManager } from '@/components/admin/catalog-entity-manager';
import { getServices } from '@/server/container';

export const metadata: Metadata = { title: 'Категории' };

/** Категории (TECH.md §4.11.2): порядок в меню и на главной, изображение, «есть размеры». */
export default function AdminCategoriesPage() {
  return (
    <>
      <AdminPageHeader
        title="Категории"
        description="Порядок списка — порядок в меню и на главной. Категорию с товарами удалить нельзя"
      />
      <CatalogEntityManager kind="category" items={getServices().adminCategories.list()} />
    </>
  );
}
