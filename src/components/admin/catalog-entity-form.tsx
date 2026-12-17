'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useId, useState, useTransition } from 'react';
import { Controller, useForm, type Control } from 'react-hook-form';
import { toast } from '@/lib/toast';

import { AdminField, fieldAria } from '@/components/admin/admin-field';
import { ImageDropZone } from '@/components/admin/image-drop-zone';
import { FormError } from '@/components/common/text-field';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useImageUpload } from '@/hooks/use-image-upload';
import { applyActionError } from '@/lib/action-form';
import { slugify } from '@/lib/transliterate';
import { saveCategoryAction, saveCollectionAction } from '@/server/actions/admin-catalog.actions';
import type { AdminCategoryDto, AdminCollectionDto, StagedImageDto } from '@/shared/dto/admin.dto';
import {
  categoryFormSchema,
  type CategoryFormData,
  type CategoryFormInput,
} from '@/shared/schemas/catalog-entity-form';

export type CatalogEntityKind = 'category' | 'collection';

type CatalogEntityFormProps = {
  kind: CatalogEntityKind;
  /** null — создание */
  entity: AdminCategoryDto | AdminCollectionDto | null;
  onSaved: () => void;
  onCancel: () => void;
};

const FIELDS = ['name', 'slug', 'description', 'hasSizes', 'imageUploadId'] as const;

/**
 * Общая форма категории и коллекции (TECH.md §4.11.2, §8.3): название, slug, описание, активность;
 * у категории — ещё изображение и «есть размеры». Значения — по схеме категории: лишние поля
 * коллекции сервер отбрасывает (Zod).
 */
export function CatalogEntityForm({ kind, entity, onSaved, onCancel }: CatalogEntityFormProps) {
  const isCategory = kind === 'category';
  const category = entity && 'hasSizes' in entity ? entity : null;
  const [pending, startTransition] = useTransition();
  const [slugFollowsName, setSlugFollowsName] = useState(entity === null);
  const [preview, setPreview] = useState<string | null>(category?.imageUrl ?? null);
  const ids = useId();
  const form = useForm({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: entity?.name ?? '',
      slug: entity?.slug ?? '',
      description: entity?.description ?? '',
      isActive: entity?.isActive ?? true,
      hasSizes: category?.hasSizes ?? false,
      imageUploadId: null,
      removeImage: false,
    } satisfies CategoryFormInput,
  });
  const { errors } = form.formState;

  const onUploaded = useCallback(
    (image: StagedImageDto) => {
      setPreview(image.thumbSrc);
      form.setValue('imageUploadId', image.uploadId);
      form.setValue('removeImage', false);
    },
    [form],
  );
  const { upload, uploads, dismiss, pending: uploading } = useImageUpload(onUploaded);

  const submit = form.handleSubmit(() => {
    startTransition(async () => {
      const values = form.getValues();
      const id = entity?.id ?? null;
      const result = isCategory
        ? await saveCategoryAction({ id, data: values })
        : await saveCollectionAction({ id, data: values });
      if (!result.ok) {
        applyActionError(result.error, form.setError, FIELDS);
        return;
      }
      toast.success(isCategory ? 'Категория сохранена' : 'Коллекция сохранена');
      onSaved();
    });
  });

  const field = (name: 'name' | 'slug' | 'description') => `${ids}-${name}`;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void submit(event);
      }}
      className="flex flex-col gap-4"
    >
      <FormError message={errors.root?.message} />
      <AdminField label="Название" htmlFor={field('name')} error={errors.name?.message} required>
        <Input
          {...fieldAria(field('name'), errors.name?.message)}
          {...form.register('name', {
            onChange: (event: { target: { value: string } }) => {
              if (slugFollowsName) form.setValue('slug', slugify(event.target.value));
            },
          })}
        />
      </AdminField>
      <AdminField
        label="Slug (адрес в каталоге)"
        htmlFor={field('slug')}
        error={errors.slug?.message}
        hint="Латиница, цифры и дефис"
        required
      >
        <Input
          {...fieldAria(field('slug'), errors.slug?.message, true)}
          {...form.register('slug', {
            onChange: () => {
              setSlugFollowsName(false);
            },
          })}
        />
      </AdminField>
      <AdminField
        label="Описание"
        htmlFor={field('description')}
        error={errors.description?.message}
      >
        <Textarea
          rows={3}
          {...fieldAria(field('description'), errors.description?.message)}
          {...form.register('description')}
        />
      </AdminField>

      {isCategory && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Изображение</span>
          {preview && (
            <div className="flex items-center gap-3">
              <div className="relative size-20 overflow-hidden rounded-md bg-surface-muted">
                <Image
                  src={preview}
                  alt=""
                  fill
                  unoptimized
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setPreview(null);
                  form.setValue('imageUploadId', null);
                  form.setValue('removeImage', true);
                }}
              >
                Убрать изображение
              </Button>
            </div>
          )}
          <ImageDropZone
            multiple={false}
            uploads={uploads}
            onDismiss={dismiss}
            onFiles={(files) => {
              upload(files.slice(0, 1));
            }}
            hint="Карточка категории на главной: JPEG, PNG или WebP до 10 МБ"
          />
          {errors.imageUploadId?.message && (
            <p className="text-xs text-danger">{errors.imageUploadId.message}</p>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3">
        {isCategory && (
          <FlagField
            control={form.control}
            name="hasSizes"
            label="Есть размеры"
            hint="Кольца, браслеты: у товаров таблица «размер → остаток» и фильтр размеров"
            error={errors.hasSizes?.message}
          />
        )}
        <FlagField
          control={form.control}
          name="isActive"
          label="Активна"
          hint={
            isCategory
              ? 'Скрытая категория прячет с витрины и свои товары'
              : 'Скрытая коллекция пропадает из фильтров и со страницы коллекций'
          }
        />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Отмена
        </Button>
        <Button type="submit" disabled={pending || uploading}>
          {pending && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
          Сохранить
        </Button>
      </DialogFooter>
    </form>
  );
}

function FlagField({
  control,
  name,
  label,
  hint,
  error,
}: {
  control: Control<CategoryFormInput, unknown, CategoryFormData>;
  name: 'hasSizes' | 'isActive';
  label: string;
  hint: string;
  error?: string | undefined;
}) {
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
            aria-invalid={error ? true : undefined}
            className="mt-0.5"
          />
          <div className="flex flex-col gap-0.5">
            <Label htmlFor={id}>{label}</Label>
            <p
              id={`${id}-hint`}
              className={error ? 'text-xs text-danger' : 'text-xs text-text-muted'}
            >
              {error ?? hint}
            </p>
          </div>
        </div>
      )}
    />
  );
}
