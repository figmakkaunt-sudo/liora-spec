import { AdminFilters } from '@/components/admin/admin-filters';
import { NativeSelect } from '@/components/admin/native-select';
import type { AdminProductOptionsDto } from '@/shared/dto/admin.dto';
import type { AdminProductsQuery } from '@/shared/schemas/admin-products-query';

const ACTIVITY_OPTIONS = [
  { value: 'active', label: 'На витрине' },
  { value: 'inactive', label: 'Скрытые' },
];

/** Поиск и фильтры товаров (TECH.md §4.11.1): категория, коллекция, видимость. */
export function ProductsFilters({
  query,
  options,
}: {
  query: AdminProductsQuery;
  options: AdminProductOptionsDto;
}) {
  return (
    <AdminFilters
      action="/admin/products"
      label="Поиск и фильтры товаров"
      q={query.q}
      searchLabel="Поиск по названию или артикулу"
      searchPlaceholder="Название или артикул"
    >
      <NativeSelect
        name="category"
        aria-label="Категория"
        defaultValue={query.categoryId === null ? '' : String(query.categoryId)}
        placeholder="Все категории"
        options={options.categories.map((c) => ({ value: String(c.id), label: c.name }))}
        className="w-44"
      />
      <NativeSelect
        name="collection"
        aria-label="Коллекция"
        defaultValue={query.collectionId === null ? '' : String(query.collectionId)}
        placeholder="Все коллекции"
        options={options.collections.map((c) => ({ value: String(c.id), label: c.name }))}
        className="w-44"
      />
      <NativeSelect
        name="active"
        aria-label="Видимость на витрине"
        defaultValue={query.activity === 'all' ? '' : query.activity}
        placeholder="Все товары"
        options={ACTIVITY_OPTIONS}
        className="w-40"
      />
    </AdminFilters>
  );
}
