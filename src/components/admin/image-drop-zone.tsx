'use client';

import { ImagePlus, LoaderCircle, X } from 'lucide-react';
import { useId, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import type { UploadState } from '@/hooks/use-image-upload';
import { cn } from '@/lib/utils';
import { IMAGE_ACCEPT } from '@/shared/constants/admin';

type ImageDropZoneProps = {
  onFiles: (files: File[]) => void;
  uploads: readonly UploadState[];
  onDismiss: (key: string) => void;
  multiple?: boolean;
  disabled?: boolean;
  /** Подсказка под кнопкой */
  hint?: string;
};

/**
 * Зона загрузки фото: перетаскивание файлов (drag & drop) или выбор через кнопку — с клавиатуры
 * работает кнопка. Под зоной — файлы в работе и ошибки по каждому.
 */
export function ImageDropZone({
  onFiles,
  uploads,
  onDismiss,
  multiple = true,
  disabled = false,
  hint,
}: ImageDropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const hintId = useId();

  return (
    <div className="flex flex-col gap-2">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => {
          setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!disabled) onFiles([...event.dataTransfer.files]);
        }}
        className={cn(
          'flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-6 text-center transition-colors',
          dragging && 'border-link bg-accent-soft/50',
          disabled && 'opacity-50',
        )}
      >
        <ImagePlus size={24} strokeWidth={1.25} aria-hidden="true" className="text-text-muted" />
        <p className="text-sm">Перетащите фото сюда или</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          aria-describedby={hint ? hintId : undefined}
          onClick={() => inputRef.current?.click()}
        >
          Выберите файлы
        </Button>
        {hint && (
          <p id={hintId} className="text-xs text-text-muted">
            {hint}
          </p>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={IMAGE_ACCEPT}
          multiple={multiple}
          hidden
          onChange={(event) => {
            onFiles([...(event.target.files ?? [])]);
            event.target.value = '';
          }}
        />
      </div>
      {uploads.length > 0 && (
        <ul aria-live="polite" className="flex flex-col gap-1 text-sm">
          {uploads.map((upload) => (
            <li key={upload.key} className="flex items-center gap-2">
              {upload.error === null ? (
                <>
                  <LoaderCircle
                    size={14}
                    aria-hidden="true"
                    className="text-text-muted motion-safe:animate-spin"
                  />
                  <span className="text-text-muted">Загружаем «{upload.name}»…</span>
                </>
              ) : (
                <>
                  <span className="text-danger">
                    «{upload.name}»: {upload.error}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Скрыть ошибку файла ${upload.name}`}
                    onClick={() => {
                      onDismiss(upload.key);
                    }}
                  >
                    <X aria-hidden="true" />
                  </Button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
