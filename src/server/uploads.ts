import 'server-only';

import { getContainer, getServices } from '@/server/container';
import { isAppError } from '@/server/core/errors';
import type { ILogger } from '@/server/core/logger';
import type { MediaService } from '@/server/modules/media/media.service';
import { getCurrentUser } from '@/server/session';
import { IMAGE_MAX_BYTES } from '@/shared/constants/admin';
import type { StagedImageDto } from '@/shared/dto/admin.dto';
import type { SessionUserDto } from '@/shared/dto/user.dto';
import type { ActionResult, ErrorCode } from '@/shared/types/action-result';

/*
 * HTTP-точки фото (рядом с session.ts: app/ не импортирует src/server/modules).
 * Ответ загрузки — тот же ActionResult, что у server actions.
 */

/** Запас на служебные части multipart поверх самого файла */
const MULTIPART_OVERHEAD = 64 * 1024;

function failure(status: number, code: ErrorCode, message: string): Response {
  const body: ActionResult<never> = { ok: false, error: { code, message } };
  return Response.json(body, { status });
}

/**
 * CSRF (TECH.md §9.9): запрос должен прийти со страницы этого же сайта — Origin совпадает
 * с хостом запроса (за прокси — X-Forwarded-Host), как проверяют server actions Next.
 */
function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/**
 * POST /api/admin/uploads (TECH.md §5.3.8, §9.7): только администратор; файл — поле file
 * multipart-формы, до 10 МБ; формат проверяет ImageProcessor по содержимому. Результат —
 * черновик фото, который форма товара или категории привяжет при сохранении.
 */
export function buildUploadHandler(resolve: () => UploadDeps) {
  return async (request: Request): Promise<Response> => {
    const { currentUser, media, logger } = resolve();
    return upload(request, await currentUser(), media, logger);
  };
}

export type UploadDeps = {
  currentUser: () => Promise<SessionUserDto | null>;
  media: Pick<MediaService, 'stage'>;
  logger: ILogger;
};

export const handleAdminUpload = buildUploadHandler(() => ({
  currentUser: getCurrentUser,
  media: getServices().media,
  logger: getContainer().logger,
}));

async function upload(
  request: Request,
  user: SessionUserDto | null,
  media: UploadDeps['media'],
  logger: ILogger,
): Promise<Response> {
  if (!isSameOrigin(request)) return failure(403, 'FORBIDDEN', 'Запрос с другого сайта');
  if (!user) return failure(401, 'UNAUTHORIZED', 'Войдите в аккаунт администратора');
  if (user.role !== 'admin') return failure(403, 'FORBIDDEN', 'Недостаточно прав');

  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > IMAGE_MAX_BYTES + MULTIPART_OVERHEAD) {
    return failure(413, 'VALIDATION', 'Фото больше 10 МБ');
  }
  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get('file');
  } catch {
    return failure(400, 'VALIDATION', 'Не удалось прочитать файл');
  }
  if (!(file instanceof File)) return failure(400, 'VALIDATION', 'Выберите файл');
  if (file.size > IMAGE_MAX_BYTES) return failure(413, 'VALIDATION', 'Фото больше 10 МБ');

  try {
    const staged = await media.stage(Buffer.from(await file.arrayBuffer()));
    const body: ActionResult<StagedImageDto> = { ok: true, data: staged };
    return Response.json(body, { status: 201 });
  } catch (error) {
    if (isAppError(error)) return failure(400, error.code, error.message);
    logger.error('Не удалось обработать загруженное фото', error);
    return failure(500, 'INTERNAL', 'Не удалось обработать фото. Попробуйте ещё раз');
  }
}

/** Сегмент пути загрузки: только сгенерированные имена (латиница, цифры, дефис) */
const SEGMENT = /^[a-z0-9-]+$/i;
const FILE = /^[a-z0-9-]+\.webp$/i;

/**
 * Запасная раздача /uploads/… (решение заказчика): production-Next отдаёт из public/ только
 * файлы, которые были там при сборке, — фото, загруженные в админке позже, читаются с диска.
 */
export async function serveUpload(
  segments: readonly string[],
  media: Pick<MediaService, 'readByUrl'> = getServices().media,
): Promise<Response> {
  const file = segments.at(-1);
  const valid =
    file !== undefined &&
    FILE.test(file) &&
    segments.slice(0, -1).every((part) => SEGMENT.test(part));
  const data = valid ? await media.readByUrl(`/uploads/${segments.join('/')}`) : null;
  if (!data) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: {
      'Content-Type': 'image/webp',
      // имена файлов уникальны (UUID) — содержимое по адресу не меняется
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
