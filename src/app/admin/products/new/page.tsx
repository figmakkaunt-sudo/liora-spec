import type { Metadata } from 'next';

import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { ProductForm } from '@/components/admin/product-form';
import { getServices } from '@/server/container';
import type { ProductFormInput } from '@/shared/schemas/product-form';

export const metadata: Metadata = { title: 'Новый товар' };

const EMPTY_PRODUCT: ProductFormInput = {
  name: '',
  slug: '',
  sku: '',
  categoryId: '',
  collectionId: '',
  description: '',
  careText: '',
  metal: '',
  metalColor: '',
  purity: '',
  insertName: '',
  weightG: '',
  widthMm: '',
  price: '',
  oldPrice: '',
  isNew: false,
  isActive: true,
  variants: [{ size: '', stock: '0' }],
  images: [],
};

/** Создание товара (TECH.md §4.11.1) — та же форма, что и редактирование. */
export default function NewProductPage() {
  return (
    <>
      <AdminPageHeader title="Новый товар" />
      <ProductForm
        productId={null}
        initialValues={EMPTY_PRODUCT}
        initialPreviews={{}}
        options={getServices().adminProducts.options()}
      />
    </>
  );
}
