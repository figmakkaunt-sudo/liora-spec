import 'server-only';

import { randomUUID } from 'node:crypto';

import { DAY_MS, HOUR_MS, type IClock } from '@/server/core/clock';
import type { ILogger } from '@/server/core/logger';
import type { IFileStorage } from '@/server/modules/media/file.storage';
import type { IImageProcessor } from '@/server/modules/media/image.processor';
import type { StagedImageDto } from '@/shared/dto/admin.dto';

const STAGING_DIR = 'staging';
/** Загрузка, которую так и не сохранили в форме, удаляется через сутки */
const STAGING_TTL_MS = DAY_MS;
/**
 * Фоновых задач нет — уборку запускает загрузка фото, но не чаще раза в час: чтение папки
 * при каждой загрузке ничего не даёт, черновики всё равно живут сутки.
 */
const SWEEP_INTERVAL_MS = HOUR_MS;
const PUBLIC_PREFIX = '/uploads/';

type ImageSize = 'full' | 'thumb';

function stagedPath(uploadId: string, size: ImageSize): string {
  return `${STAGING_DIR}/${uploadId}-${size === 'full' ? '1600' : '600'}.webp`;
}

/** Пути фото товара (TECH.md §5.3.8): products/{productId}/{id}-{1600|600}.webp */
export function productImagePaths(productId: number, uploadId: string) {
  const base = `products/${String(productId)}/${uploadId}`;
  return { full: `${base}-1600.webp`, thumb: `${base}-600.webp` };
}

export function categoryImagePathFor(uploadId: string): string {
  return `categories/${uploadId}.webp`;
}

/**
 * Фото админки: загрузка обрабатывается сразу (sharp) и лежит «черновиком» в staging/, пока форму
 * не сохранят; при сохранении файлы переносятся в папку товара или категории. Имена — только
 * сгенерированные UUID: путей от пользователя нет (TECH.md §9.7).
 */
export class MediaService {
  /** Время последней уборки черновиков (мс); экземпляр один на процесс — в контейнере */
  private lastSweepAt: number | null = null;

  constructor(
    private readonly storage: IFileStorage,
    private readonly processor: IImageProcessor,
    private readonly clock: IClock,
    private readonly logger: ILogger,
    private readonly newId: () => string = randomUUID,
  ) {}

  /** Проверка и обработка файла → черновик с превью. Не-изображение — ValidationError. */
  async stage(input: Buffer): Promise<StagedImageDto> {
    const image = await this.processor.process(input);
    await this.sweepStagedIfDue();
    const uploadId = this.newId();
    const src = await this.storage.save(stagedPath(uploadId, 'full'), image.full);
    const thumbSrc = await this.storage.save(stagedPath(uploadId, 'thumb'), image.thumb);
    return { uploadId, src, thumbSrc, width: image.width, height: image.height };
  }

  /** Размеры черновика; null — такой загрузки нет (устарела или id чужой). */
  async inspectStaged(uploadId: string): Promise<{ width: number; height: number } | null> {
    const full = await this.storage.read(stagedPath(uploadId, 'full'));
    if (!full || !(await this.storage.exists(stagedPath(uploadId, 'thumb')))) return null;
    return this.processor.dimensions(full);
  }

  /** Черновик → папка товара. */
  async commitProductImage(uploadId: string, productId: number): Promise<void> {
    const target = productImagePaths(productId, uploadId);
    await this.storage.move(stagedPath(uploadId, 'full'), target.full);
    await this.storage.move(stagedPath(uploadId, 'thumb'), target.thumb);
  }

  /** Черновик → изображение категории (одно, 1600 px); миниатюра не нужна. */
  async commitCategoryImage(uploadId: string): Promise<void> {
    await this.storage.move(stagedPath(uploadId, 'full'), categoryImagePathFor(uploadId));
    await this.storage.remove(stagedPath(uploadId, 'thumb'));
  }

  publicUrl(relativePath: string): string {
    return this.storage.publicUrl(relativePath);
  }

  /** Удаление файлов по публичным URL из БД (/uploads/…); чужие URL пропускаются. */
  async removeByUrls(urls: readonly string[]): Promise<void> {
    for (const url of urls) {
      if (url.startsWith(PUBLIC_PREFIX)) await this.storage.remove(url.slice(PUBLIC_PREFIX.length));
    }
  }

  /** Файл из хранилища по публичному URL — для запасной раздачи /uploads/…. */
  readByUrl(url: string): Promise<Buffer | null> {
    return url.startsWith(PUBLIC_PREFIX)
      ? this.storage.read(url.slice(PUBLIC_PREFIX.length))
      : Promise.resolve(null);
  }

  /**
   * Удаление черновиков старше суток — при загрузке, не чаще раза в час. Сбой уборки
   * загрузку не ломает: следующая попытка — через час.
   */
  private async sweepStagedIfDue(): Promise<void> {
    const now = this.clock.now().getTime();
    if (this.lastSweepAt !== null && now - this.lastSweepAt < SWEEP_INTERVAL_MS) return;
    this.lastSweepAt = now;
    try {
      for (const file of await this.storage.list(STAGING_DIR)) {
        if (file.modifiedAt.getTime() < now - STAGING_TTL_MS) await this.storage.remove(file.path);
      }
    } catch (error) {
      this.logger.error('Не удалось убрать устаревшие черновики фото', error);
    }
  }
}
