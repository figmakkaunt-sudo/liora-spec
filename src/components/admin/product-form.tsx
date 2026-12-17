'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useState, useTransition } from 'react';
import { FormProvider, useForm, useWatch, type Path } from 'react-hook-form';
import { toast } from '@/lib/toast';

import { AdminCard } from '@/components/admin/admin-card';
import { ProductDangerZone } from '@/components/admin/product-danger-zone';
import { MainFields, MaterialFields, PriceFields } from '@/components/admin/product-form-sections';
import { ProductImagesField } from '@/components/admin/product-images-field';
import { ProductVariantsField } from '@/components/admin/product-variants-field';
import { FormError } from '@/components/common/text-field';
import { Button } from '@/components/ui/button';
import { applyActionError } from '@/lib/action-form';
import { saveProductAction } from '@/server/actions/admin-catalog.actions';
import { adminProductPath } from '@/shared/constants/navigation';
import type { AdminProductOptionsDto } from '@/shared/dto/admin.dto';
import { productFormSchema, type ProductFormInput } from '@/shared/schemas/product-form';

type ProductFormProps = {
  /** null — новый товар */
  productId: number | null;
  initialValues: ProductFormInput;
  /** Миниатюры сохранённых фото по id */
  initialPreviews: Record<number, string>;
  options: AdminProductOptionsDto;
  /** Для «Удалить навсегда»: товар есть в заказах — нельзя */
  inOrders?: boolean;
};

/** Пути ошибок сервера, которые есть в форме: поля, строки вариантов, фото */
const FIELD_PATH =
  /^(name|slug|sku|categoryId|collectionId|description|careText|metal|metalColor|purity|insertName|weightG|widthMm|price|oldPrice|variants(\.\d+\.(size|stock))?|images(\.\d+(\.alt)?)?)$/;

/**
 * Форма товара (TECH.md §4.11.1) — одна для создания и редактирования. Проверка — той же Zod-схемой,
 * что на сервере; ошибки сервера (уникальность slug и артикула, металл, фото) — у полей.
 */
export function ProductForm({
  productId,
  initialValues,
  initialPreviews,
  options,
  inOrders = false,
}: ProductFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [slugFollowsName, setSlugFollowsName] = useState(productId === null);
  const [uploading, setUploading] = useState(false);
  const [previews, setPreviews] = useState<ReadonlyMap<string | number, string>>(
    () => new Map(Object.entries(initialPreviews).map(([id, src]) => [Number(id), src])),
  );
  const form = useForm({ resolver: zodResolver(productFormSchema), defaultValues: initialValues });

  const categoryId = useWatch({ control: form.control, name: 'categoryId' });
  const category = options.categories.find((candidate) => String(candidate.id) === categoryId);

  const addPreview = useCallback((key: string, src: string) => {
    setPreviews((current) => new Map(current).set(key, src));
  }, []);

  /** Смена категории: у категории без размеров — один остаток (сумма прежних). */
  const changeCategory = (nextId: string) => {
    const next = options.categories.find((candidate) => String(candidate.id) === nextId);
    const variants = form.getValues('variants');
    if (next && !next.hasSizes && (variants.length !== 1 || variants[0]?.size !== '')) {
      const total = variants.reduce((sum, variant) => sum + (Number(variant.stock) || 0), 0);
      form.setValue('variants', [{ size: '', stock: String(total) }]);
    }
  };

  const submit = form.handleSubmit(() => {
    startTransition(async () => {
      const result = await saveProductAction({ id: productId, data: form.getValues() });
      if (!result.ok) {
        const fields = Object.keys(result.error.fieldErrors ?? {}).filter((path) =>
          FIELD_PATH.test(path),
        ) as Path<ProductFormInput>[];
        applyActionError(result.error, form.setError, fields);
        toast.error('Товар не сохранён — проверьте отмеченные поля');
        return;
      }
      if (!result.data) return;
      toast.success('Товар сохранён');
      if (productId === null) {
        router.replace(adminProductPath(result.data.id));
        return;
      }
      // новые фото стали сохранёнными — у них теперь id вместо черновика
      setPreviews(
        new Map(Object.entries(result.data.previews).map(([id, src]) => [Number(id), src])),
      );
      form.reset(result.data.values);
    });
  });

  return (
    <FormProvider {...form}>
      <form
        noValidate
        aria-label={productId === null ? 'Новый товар' : 'Редактирование товара'}
        onSubmit={(event) => {
          void submit(event);
        }}
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start"
      >
        <div className="flex flex-col gap-6">
          <MainFields
            options={options}
            slugFollowsName={slugFollowsName}
            onSlugEdited={() => {
              setSlugFollowsName(false);
            }}
            onCategoryChange={changeCategory}
          />
          <MaterialFields options={options} categorySlug={category?.slug ?? null} />
          <AdminCard
            title="Варианты и остатки"
            description={
              category?.hasSizes
                ? 'Размер уникален в пределах товара; размер без остатка на витрине недоступен'
                : 'У категории без размеров — один остаток'
            }
          >
            <ProductVariantsField
              hasSizes={category?.hasSizes ?? false}
              categorySlug={category?.slug ?? null}
            />
          </AdminCard>
          <AdminCard title="Фото" description="Первое фото — основное: в каталоге и корзине">
            <ProductImagesField
              previews={previews}
              onPreview={addPreview}
              onUploadingChange={setUploading}
            />
          </AdminCard>
        </div>

        <div className="flex flex-col gap-6 lg:sticky lg:top-20">
          <PriceFields />
          <div className="flex flex-col gap-3">
            <FormError message={form.formState.errors.root?.message} />
            <Button type="submit" size="lg" disabled={pending || uploading}>
              {pending ? (
                <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
              ) : (
                <Save aria-hidden="true" />
              )}
              {pending ? 'Сохраняем…' : uploading ? 'Загружаем фото…' : 'Сохранить'}
            </Button>
          </div>
          {productId !== null && <ProductDangerZone productId={productId} inOrders={inOrders} />}
        </div>
      </form>
    </FormProvider>
  );
}
