import { Pencil, Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { ProductActiveToggle } from '@/components/admin/product-active-toggle';
import { ProductsFilters } from '@/components/admin/products-filters';
import { Pagination } from '@/components/common/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatShortDateTime } from '@/lib/format-date';
import { formatPrice } from '@/lib/format-price';
import { getServices } from '@/server/container';
import { adminProductPath } from '@/shared/constants/navigation';
import type { AdminProductListItemDto } from '@/shared/dto/admin.dto';
import { adminProductsQuerySchema } from '@/shared/schemas/admin-products-query';

export const metadata: Metadata = { title: 'Товары' };

const COLUMNS: readonly DataTableColumn<AdminProductListItemDto>[] = [
  {
    key: 'thumb',
    header: <span className="sr-only">Фото</span>,
    className: 'w-14',
    cell: (product) => (
      <div className="relative size-10 overflow-hidden rounded-md bg-surface-muted">
        {product.thumbSrc && (
          <Image src={product.thumbSrc} alt="" fill sizes="40px" className="object-cover" />
        )}
      </div>
    ),
  },
  {
    key: 'name',
    header: 'Название',
    className: 'max-w-72 whitespace-normal',
    cell: (product) => (
      <Link
        href={adminProductPath(product.id)}
        className="font-medium hover:underline focus-visible:outline-2 focus-visible:outline-ring"
      >
        {product.name}
      </Link>
    ),
  },
  { key: 'sku', header: 'Артикул', cell: (product) => product.sku },
  { key: 'category', header: 'Категория', cell: (product) => product.categoryName },
  {
    key: 'price',
    header: 'Цена',
    className: 'text-right',
    cell: (product) => (
      <div className="flex flex-col items-end">
        <span>{formatPrice(product.price)}</span>
        {product.oldPrice !== null && (
          <s className="text-xs text-text-muted">{formatPrice(product.oldPrice)}</s>
        )}
      </div>
    ),
  },
  {
    key: 'stock',
    header: 'Остаток',
    className: 'text-right',
    cell: (product) => (
      <span className={product.totalStock === 0 ? 'text-danger' : undefined}>
        {product.totalStock}
      </span>
    ),
  },
  {
    key: 'flags',
    header: 'Статус',
    cell: (product) => (
      <div className="flex flex-wrap gap-1">
        {product.isActive ? (
          <Badge variant="secondary">Активен</Badge>
        ) : (
          <Badge variant="outline" className="text-text-muted">
            Скрыт
          </Badge>
        )}
        {product.isNew && <Badge className="bg-accent-soft text-text">Новинка</Badge>}
      </div>
    ),
  },
  {
    key: 'updated',
    header: 'Изменён',
    className: 'text-text-muted',
    cell: (product) => formatShortDateTime(product.updatedAt),
  },
  {
    key: 'actions',
    header: <span className="sr-only">Действия</span>,
    className: 'text-right',
    cell: (product) => (
      <div className="flex justify-end gap-1">
        <Button asChild variant="ghost" size="sm">
          <Link href={adminProductPath(product.id)} aria-label={`Изменить: ${product.name}`}>
            <Pencil aria-hidden="true" />
            Изменить
          </Link>
        </Button>
        <ProductActiveToggle id={product.id} name={product.name} active={product.isActive} />
      </div>
    ),
  },
];

/** Товары (TECH.md §4.11.1): поиск, фильтры, серверная пагинация по 20 — всё в URL. */
export default async function AdminProductsPage({ searchParams }: PageProps<'/admin/products'>) {
  // searchParams Next — прокси: копия в обычный объект перед Zod
  const params = { ...(await searchParams) };
  const query = adminProductsQuerySchema.parse(params);
  const services = getServices();
  const page = services.adminProducts.list(query);

  return (
    <>
      <AdminPageHeader
        title="Товары"
        description={`Найдено: ${String(page.total)}`}
        actions={
          <Button asChild>
            <Link href="/admin/products/new">
              <Plus aria-hidden="true" />
              Добавить товар
            </Link>
          </Button>
        }
      />
      <ProductsFilters query={query} options={services.adminProducts.options()} />
      <DataTable
        caption="Товары каталога"
        columns={COLUMNS}
        rows={page.items}
        rowKey={(product) => product.id}
        rowClassName={(product) => (product.isActive ? undefined : 'bg-surface-muted/50')}
        empty="Ничего не найдено — измените поиск или фильтры"
      />
      <Pagination
        page={page.page}
        totalPages={page.totalPages}
        pathname="/admin/products"
        searchParams={params}
        className="mt-6"
      />
    </>
  );
}
