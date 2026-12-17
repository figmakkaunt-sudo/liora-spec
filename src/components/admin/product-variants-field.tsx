'use client';

import { Plus, Trash2 } from 'lucide-react';
import { useId } from 'react';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';

import { AdminField, fieldAria } from '@/components/admin/admin-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MAX_PRODUCT_VARIANTS } from '@/shared/constants/admin';
import { BRACELET_SIZES, RING_SIZES } from '@/shared/constants/catalog';
import { sizeTitle } from '@/shared/constants/labels';
import type { ProductFormInput } from '@/shared/schemas/product-form';

/** Стандартные размеры для быстрого добавления (TECH.md §2.2) */
const STANDARD_SIZES: Readonly<Record<string, readonly number[]>> = {
  rings: RING_SIZES,
  bracelets: BRACELET_SIZES,
};

type ProductVariantsFieldProps = {
  /** Категория с размерами — таблица «размер → остаток», иначе одно поле «Остаток» */
  hasSizes: boolean;
  categorySlug: string | null;
};

/** Варианты товара (TECH.md §4.11.1): размер уникален в пределах товара. */
export function ProductVariantsField({ hasSizes, categorySlug }: ProductVariantsFieldProps) {
  const { control, register, getFieldState, formState } = useFormContext<ProductFormInput>();
  const { fields, append, remove } = useFieldArray({ control, name: 'variants' });
  const values = useWatch({ control, name: 'variants' });
  const idPrefix = useId();
  const listError = getFieldState('variants', formState).error;
  const listMessage = listError?.message ?? listError?.root?.message;

  if (!hasSizes) {
    const id = `${idPrefix}-stock`;
    const error = getFieldState('variants.0.stock', formState).error?.message ?? listMessage;
    return (
      <AdminField label="Остаток, шт." htmlFor={id} error={error} required className="max-w-40">
        <Input inputMode="numeric" {...fieldAria(id, error)} {...register('variants.0.stock')} />
      </AdminField>
    );
  }

  const present = new Set(values.map((variant) => Number(variant.size.replace(',', '.'))));
  const suggestions = (STANDARD_SIZES[categorySlug ?? ''] ?? []).filter(
    (size) => !present.has(size),
  );
  const total = values.reduce((sum, variant) => sum + (Number(variant.stock) || 0), 0);

  return (
    <div className="flex flex-col gap-3">
      <table className="w-full max-w-md text-sm">
        <caption className="sr-only">Размеры и остатки</caption>
        <thead>
          <tr className="text-left text-text-muted">
            <th scope="col" className="pb-1 font-normal">
              {sizeTitle(categorySlug)}
            </th>
            <th scope="col" className="pb-1 font-normal">
              Остаток, шт.
            </th>
            <th scope="col">
              <span className="sr-only">Удалить</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {fields.map((field, index) => {
            const sizeError = getFieldState(`variants.${index}.size`, formState).error?.message;
            const stockError = getFieldState(`variants.${index}.stock`, formState).error?.message;
            const sizeId = `${idPrefix}-size-${String(index)}`;
            const stockId = `${idPrefix}-stock-${String(index)}`;
            return (
              <tr key={field.id} className="align-top">
                <td className="py-1 pr-2">
                  <label htmlFor={sizeId} className="sr-only">
                    Размер, строка {index + 1}
                  </label>
                  <Input
                    inputMode="decimal"
                    placeholder="16.5"
                    {...fieldAria(sizeId, sizeError, sizeError)}
                    {...register(`variants.${index}.size`)}
                  />
                  {sizeError && (
                    <p id={`${sizeId}-message`} className="mt-1 text-xs text-danger">
                      {sizeError}
                    </p>
                  )}
                </td>
                <td className="py-1 pr-2">
                  <label htmlFor={stockId} className="sr-only">
                    Остаток, строка {index + 1}
                  </label>
                  <Input
                    inputMode="numeric"
                    {...fieldAria(stockId, stockError, stockError)}
                    {...register(`variants.${index}.stock`)}
                  />
                  {stockError && (
                    <p id={`${stockId}-message`} className="mt-1 text-xs text-danger">
                      {stockError}
                    </p>
                  )}
                </td>
                <td className="py-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={fields.length === 1}
                    aria-label={`Удалить размер, строка ${String(index + 1)}`}
                    onClick={() => {
                      remove(index);
                    }}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {listMessage && <p className="text-xs text-danger">{listMessage}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={fields.length >= MAX_PRODUCT_VARIANTS}
          onClick={() => {
            append({ size: '', stock: '0' });
          }}
        >
          <Plus aria-hidden="true" />
          Добавить размер
        </Button>
        <span className="text-xs text-text-muted">Всего на складе: {total} шт.</span>
      </div>
      {suggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-text-muted">Быстро добавить:</span>
          {suggestions.map((size) => (
            <Button
              key={size}
              type="button"
              variant="secondary"
              size="xs"
              disabled={fields.length >= MAX_PRODUCT_VARIANTS}
              onClick={() => {
                append({ size: String(size), stock: '0' });
              }}
            >
              {size}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
