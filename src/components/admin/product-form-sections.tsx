'use client';

import { useId } from 'react';
import { Controller, useFormContext, useWatch, type FieldPath } from 'react-hook-form';

import { AdminCard } from '@/components/admin/admin-card';
import { AdminField, fieldAria } from '@/components/admin/admin-field';
import { NativeSelect } from '@/components/admin/native-select';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { slugify } from '@/lib/transliterate';
import { METAL_OPTIONAL_CATEGORY, PURITIES_BY_METAL } from '@/shared/constants/admin';
import { METAL_CODES } from '@/shared/constants/catalog';
import { METAL_COLOR_LABELS } from '@/shared/constants/labels';
import type { AdminProductOptionsDto } from '@/shared/dto/admin.dto';
import type { ProductFormInput } from '@/shared/schemas/product-form';

type FieldName = FieldPath<ProductFormInput>;

/** Ошибка поля из состояния формы — у вложенных путей errors.x?.y не типизируется. */
function useError(name: FieldName): string | undefined {
  const { getFieldState, formState } = useFormContext<ProductFormInput>();
  return getFieldState(name, formState).error?.message;
}

function TextInput(props: {
  name: FieldName;
  label: string;
  required?: boolean;
  hint?: string;
  inputMode?: 'decimal' | 'numeric';
  placeholder?: string;
  className?: string;
  onValue?: (value: string) => void;
}) {
  const { register } = useFormContext<ProductFormInput>();
  const id = useId();
  const error = useError(props.name);
  const field = register(props.name, {
    onChange: (event: { target: { value: string } }) => props.onValue?.(event.target.value),
  });
  return (
    <AdminField
      label={props.label}
      htmlFor={id}
      error={error}
      hint={props.hint}
      required={props.required}
      className={props.className}
    >
      <Input
        inputMode={props.inputMode}
        placeholder={props.placeholder}
        {...fieldAria(id, error, props.hint)}
        {...field}
      />
    </AdminField>
  );
}

function SelectInput(props: {
  name: FieldName;
  label: string;
  options: readonly { value: string; label: string }[];
  placeholder: string;
  required?: boolean;
  hint?: string;
  onValue?: (value: string) => void;
}) {
  const { register } = useFormContext<ProductFormInput>();
  const id = useId();
  const error = useError(props.name);
  return (
    <AdminField
      label={props.label}
      htmlFor={id}
      error={error}
      hint={props.hint}
      required={props.required}
    >
      <NativeSelect
        options={props.options}
        placeholder={props.placeholder}
        {...fieldAria(id, error, props.hint)}
        {...register(props.name, {
          onChange: (event: { target: { value: string } }) => props.onValue?.(event.target.value),
        })}
      />
    </AdminField>
  );
}

function TextAreaInput(props: { name: FieldName; label: string; hint?: string }) {
  const { register } = useFormContext<ProductFormInput>();
  const id = useId();
  const error = useError(props.name);
  return (
    <AdminField label={props.label} htmlFor={id} error={error} hint={props.hint}>
      <Textarea rows={4} {...fieldAria(id, error, props.hint)} {...register(props.name)} />
    </AdminField>
  );
}

type MainFieldsProps = {
  options: AdminProductOptionsDto;
  /** slug ещё не правили руками — он следует за названием */
  slugFollowsName: boolean;
  onSlugEdited: () => void;
  onCategoryChange: (categoryId: string) => void;
};

/** Основное: название, slug (транслит из названия), артикул, категория, коллекция, тексты. */
export function MainFields({
  options,
  slugFollowsName,
  onSlugEdited,
  onCategoryChange,
}: MainFieldsProps) {
  const { setValue } = useFormContext<ProductFormInput>();

  return (
    <AdminCard title="Основное">
      <TextInput
        name="name"
        label="Название"
        required
        onValue={(name) => {
          if (slugFollowsName) setValue('slug', slugify(name), { shouldValidate: false });
        }}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput
          name="slug"
          label="Slug (адрес страницы)"
          required
          hint="Латиница, цифры и дефис; по умолчанию — транслит названия"
          onValue={onSlugEdited}
        />
        <TextInput name="sku" label="Артикул" required placeholder="LR-R1017" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectInput
          name="categoryId"
          label="Категория"
          required
          placeholder="Выберите категорию"
          options={options.categories.map((c) => ({ value: String(c.id), label: c.name }))}
          onValue={onCategoryChange}
        />
        <SelectInput
          name="collectionId"
          label="Коллекция"
          placeholder="Без коллекции"
          options={options.collections.map((c) => ({ value: String(c.id), label: c.name }))}
        />
      </div>
      <TextAreaInput name="description" label="Описание" hint="Вкладка «О товаре»" />
      <TextAreaInput
        name="careText"
        label="Уход за изделием"
        hint="Если пусто — на странице товара общий текст ухода"
      />
    </AdminCard>
  );
}

/** Материал: металл (кроме сертификатов), цвет (у золота), проба по металлу, вставка, вес, ширина. */
export function MaterialFields({
  options,
  categorySlug,
}: {
  options: AdminProductOptionsDto;
  categorySlug: string | null;
}) {
  const { control, setValue, getValues } = useFormContext<ProductFormInput>();
  const metal = useWatch({ control, name: 'metal' });
  const metalOptional = categorySlug === METAL_OPTIONAL_CATEGORY;

  return (
    <AdminCard title="Материал">
      <div className="grid gap-4 sm:grid-cols-3">
        <SelectInput
          name="metal"
          label="Металл"
          required={!metalOptional}
          placeholder={metalOptional ? 'Без металла' : 'Выберите металл'}
          hint={metalOptional ? 'У сертификатов металла нет' : undefined}
          options={options.metals.map((m) => ({ value: m.code, label: m.name }))}
          onValue={(value) => {
            // цвет — только у золота; проба — из допустимых для металла
            if (value !== 'gold') setValue('metalColor', '');
            const allowed = METAL_CODES.find((code) => code === value);
            const purity = getValues('purity');
            if (!allowed || !PURITIES_BY_METAL[allowed].map(String).includes(purity)) {
              setValue('purity', '');
            }
          }}
        />
        {metal === 'gold' && (
          <SelectInput
            name="metalColor"
            label="Цвет золота"
            placeholder="Не указан"
            options={Object.entries(METAL_COLOR_LABELS).map(([value, label]) => ({ value, label }))}
          />
        )}
        <SelectInput
          name="purity"
          label="Проба"
          placeholder="Не указана"
          options={(metal ? PURITIES_BY_METAL[metal] : []).map((purity) => ({
            value: String(purity),
            label: String(purity),
          }))}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <TextInput name="insertName" label="Вставка" placeholder="сапфир" />
        <TextInput name="weightG" label="Вес, г" inputMode="decimal" placeholder="2.5" />
        <TextInput name="widthMm" label="Ширина, мм" inputMode="decimal" placeholder="1.5" />
      </div>
    </AdminCard>
  );
}

function FlagCheckbox({
  name,
  label,
  hint,
}: {
  name: 'isNew' | 'isActive';
  label: string;
  hint: string;
}) {
  const { control } = useFormContext<ProductFormInput>();
  const id = useId();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <div className="flex items-start gap-2.5">
          <Checkbox
            id={id}
            ref={field.ref}
            checked={field.value}
            onCheckedChange={(checked) => {
              field.onChange(checked === true);
            }}
            aria-describedby={`${id}-hint`}
            className="mt-0.5"
          />
          <div className="flex flex-col gap-0.5">
            <Label htmlFor={id}>{label}</Label>
            <p id={`${id}-hint`} className="text-xs text-text-muted">
              {hint}
            </p>
          </div>
        </div>
      )}
    />
  );
}

/** Цена (рубли с копейками), старая цена, флаги «Новинка» и «Активен». */
export function PriceFields() {
  return (
    <AdminCard title="Цена и публикация">
      <TextInput
        name="price"
        label="Цена, ₽"
        required
        inputMode="decimal"
        placeholder="23 679,50"
      />
      <TextInput
        name="oldPrice"
        label="Старая цена, ₽"
        inputMode="decimal"
        hint="Больше цены — на витрине зачёркнута, разница — скидка"
      />
      <FlagCheckbox name="isNew" label="Новинка" hint="Попадёт в «Новинки» и на главную" />
      <FlagCheckbox name="isActive" label="Активен" hint="Снятый флаг скрывает товар с витрины" />
    </AdminCard>
  );
}
