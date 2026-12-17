import { useCallback, useState } from 'react';

import { ADMIN_UPLOAD_PATH, IMAGE_MAX_BYTES } from '@/shared/constants/admin';
import type { StagedImageDto } from '@/shared/dto/admin.dto';
import type { ActionResult } from '@/shared/types/action-result';

export type UploadState = { key: string; name: string; error: string | null };

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Ответ POST /api/admin/uploads: ActionResult, как у server actions. */
async function postImage(file: File): Promise<ActionResult<StagedImageDto>> {
  const body = new FormData();
  body.set('file', file);
  try {
    const response = await fetch(ADMIN_UPLOAD_PATH, { method: 'POST', body });
    return (await response.json()) as ActionResult<StagedImageDto>;
  } catch {
    return { ok: false, error: { code: 'INTERNAL', message: 'Нет связи с сервером' } };
  }
}

/**
 * Загрузка фото в админке: каждый файл — отдельный запрос, сервер возвращает черновик
 * (uploadId + превью). Тип и размер проверяются и здесь — чтобы не гонять заведомо лишний файл,
 * но решает сервер: формат определяется по содержимому (TECH.md §5.3.8).
 */
export function useImageUpload(onUploaded: (image: StagedImageDto) => void) {
  const [uploads, setUploads] = useState<UploadState[]>([]);

  const finish = useCallback((key: string, error: string | null) => {
    setUploads((current) =>
      error === null
        ? current.filter((upload) => upload.key !== key)
        : current.map((upload) => (upload.key === key ? { ...upload, error } : upload)),
    );
  }, []);

  /** Файлы — по очереди: фото встают в форму в порядке выбора, а не в порядке ответа сервера. */
  const upload = useCallback(
    (files: Iterable<File>) => {
      const queue = [...files].map((file) => ({
        file,
        key: `${file.name}-${String(file.size)}-${String(Math.random())}`,
      }));
      setUploads((current) => [
        ...current,
        ...queue.map(({ file, key }) => ({ key, name: file.name, error: null })),
      ]);
      void (async () => {
        for (const { file, key } of queue) {
          if (file.type && !ACCEPTED_TYPES.includes(file.type)) {
            finish(key, 'Это не фото: подходят JPEG, PNG и WebP');
            continue;
          }
          if (file.size > IMAGE_MAX_BYTES) {
            finish(key, 'Файл больше 10 МБ');
            continue;
          }
          const result = await postImage(file);
          if (result.ok) onUploaded(result.data);
          finish(key, result.ok ? null : result.error.message);
        }
      })();
    },
    [finish, onUploaded],
  );

  const dismiss = useCallback((key: string) => {
    setUploads((current) => current.filter((upload) => upload.key !== key));
  }, []);

  return {
    upload,
    dismiss,
    uploads,
    pending: uploads.some((item) => item.error === null),
  };
}
