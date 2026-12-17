import { ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { ProductForm } from '@/components/admin/product-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getServices } from '@/server/container';
import { parsePositiveId } from '@/shared/utils/route-params';

export async function generateMetadata({
  params,
}: PageProps<'/admin/products/[id]'>): Promise<Metadata> {
  const id = parsePositiveId((await params).id);
  const product = id === null ? null : getServices().adminProducts.getForEdit(id);
  return { title: product ? product.values.name : 'Товар не найден' };
}

/** Редактирование товара (TECH.md §4.11.1). */
export default async function EditProductPage({ params }: PageProps<'/admin/products/[id]'>) {
  const id = parsePositiveId((await params).id);
  const services = getServices();
  const product = id === null ? null : services.adminProducts.getForEdit(id);
  if (!product) notFound();

  return (
    <>
      <AdminPageHeader
        title={product.values.name}
        description={
          <span className="flex items-center gap-2">
            Артикул {product.values.sku}
            {product.isActive ? (
              <Badge variant="secondary">Активен</Badge>
            ) : (
              <Badge variant="outline">Скрыт с витрины</Badge>
            )}
          </span>
        }
        actions={
          product.isActive && (
            <Button asChild variant="outline">
              <Link href={`/product/${product.slug}`} target="_blank">
                <ExternalLink aria-hidden="true" />
                Открыть на сайте
              </Link>
            </Button>
          )
        }
      />
      <ProductForm
        key={product.id}
        productId={product.id}
        initialValues={product.values}
        initialPreviews={product.previews}
        options={services.adminProducts.options()}
        inOrders={product.inOrders}
      />
    </>
  );
}
