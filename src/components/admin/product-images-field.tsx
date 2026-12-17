'use client';

import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useId } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';

import { ImageDropZone } from '@/components/admin/image-drop-zone';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useImageUpload } from '@/hooks/use-image-upload';
import { MAX_PRODUCT_IMAGES } from '@/shared/constants/admin';
import type { StagedImageDto } from '@/shared/dto/admin.dto';
import type { ProductFormInput } from '@/shared/schemas/product-form';

type ProductImagesFieldProps = {
  /** Превью по ключу фото: id сохранённого или uploadId черновика */
  previews: ReadonlyMap<string | number, string>;
  onPreview: (key: string, src: string) => void;
  /** Идёт загрузка — форма не сохраняется, пока фото не дошли до сервера */
  onUploadingChange: (uploading: boolean) => void;
};

/**
 * Фото товара (TECH.md §4.11.1): загрузка нескольких файлов (drag & drop), превью, порядок ↑↓,
 * подпись (alt), удаление. Первое фото — основное. Файлы привязываются к товару при сохранении.
 */
export function ProductImagesField({
  previews,
  onPreview,
  onUploadingChange,
}: ProductImagesFieldProps) {
  const { control, register, getFieldState, formState } = useFormContext<ProductFormInput>();
  // ключ строк — не 'id': по умолчанию useFieldArray записал бы туда свой ключ поверх id фото
  const { fields, append, remove, swap } = useFieldArray({
    control,
    name: 'images',
    keyName: 'key',
  });
  const idPrefix = useId();

  const onUploaded = useCallback(
    (image: StagedImageDto) => {
      onPreview(image.uploadId, image.thumbSrc);
      append({ uploadId: image.uploadId, alt: '' });
    },
    [append, onPreview],
  );
  const { upload, uploads, dismiss, pending } = useImageUpload(onUploaded);
  useEffect(() => {
    onUploadingChange(pending);
  }, [pending, onUploadingChange]);
  const free = MAX_PRODUCT_IMAGES - fields.length;
  const listError = getFieldState('images', formState).error?.message;

  return (
    <div className="flex flex-col gap-4">
      {fields.length > 0 && (
        <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {fields.map((field, index) => {
            const key = field.id === undefined ? field.uploadId : field.id;
            const src = key === undefined ? undefined : previews.get(key);
            const altId = `${idPrefix}-alt-${String(index)}`;
            const error = getFieldState(`images.${index}`, formState).error;
            return (
              <li
                key={field.key}
                className="flex flex-col gap-2 rounded-lg border border-border-subtle bg-bg p-2"
              >
                <div className="relative aspect-square overflow-hidden rounded-md bg-surface-muted">
                  {src && (
                    <Image
                      src={src}
                      alt=""
                      fill
                      unoptimized
                      loading="eager"
                      sizes="200px"
                      className="object-cover"
                    />
                  )}
                  {index === 0 && <Badge className="absolute top-2 left-2">Основное</Badge>}
                </div>
                <label htmlFor={altId} className="sr-only">
                  Подпись фото {index + 1} (alt)
                </label>
                <Input
                  id={altId}
                  placeholder="Подпись (alt) — по умолчанию название"
                  className="h-8 text-xs"
                  {...register(`images.${index}.alt`)}
                />
                {(error?.message ?? error?.root?.message) && (
                  <p className="text-xs text-danger">{error.message ?? error.root?.message}</p>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-muted">
                    {index + 1} из {fields.length}
                  </span>
                  <div className="flex gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={index === 0}
                      aria-label={`Фото ${String(index + 1)}: выше`}
                      onClick={() => {
                        swap(index, index - 1);
                      }}
                    >
                      <ArrowUp aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={index === fields.length - 1}
                      aria-label={`Фото ${String(index + 1)}: ниже`}
                      onClick={() => {
                        swap(index, index + 1);
                      }}
                    >
                      <ArrowDown aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Удалить фото ${String(index + 1)}`}
                      onClick={() => {
                        remove(index);
                      }}
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {listError && <p className="text-xs text-danger">{listError}</p>}
      <ImageDropZone
        disabled={free <= 0}
        uploads={uploads}
        onDismiss={dismiss}
        onFiles={(files) => {
          upload(files.slice(0, free));
        }}
        hint={
          free > 0
            ? `JPEG, PNG или WebP до 10 МБ, ещё ${String(free)} из ${String(MAX_PRODUCT_IMAGES)}. Фото сохранятся вместе с товаром`
            : `Не больше ${String(MAX_PRODUCT_IMAGES)} фото`
        }
      />
    </div>
  );
}
