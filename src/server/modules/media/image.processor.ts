import 'server-only';

import sharp from 'sharp';

import { ValidationError } from '@/server/core/errors';
import { IMAGE_MAX_BYTES } from '@/shared/constants/admin';

export type ProcessedImage = {
  /** До 1600 px по большей стороне, WebP */
  full: Buffer;
  /** Миниатюра до 600 px, WebP */
  thumb: Buffer;
  width: number;
  height: number;
};

export interface IImageProcessor {
  /** Проверка и перекодирование загруженного фото; не-изображение — ValidationError. */
  process(input: Buffer): Promise<ProcessedImage>;
  dimensions(input: Buffer): Promise<{ width: number; height: number }>;
}

const ALLOWED_FORMATS: readonly string[] = ['jpeg', 'png', 'webp'];
const FULL_SIZE = 1600;
const THUMB_SIZE = 600;
const QUALITY = 82;
/** Защита от «бомб» — картинок с огромным числом пикселей при маленьком файле */
const MAX_INPUT_PIXELS = 60_000_000;

export const IMAGE_REJECTED_MESSAGE = 'Загрузите фото в формате JPEG, PNG или WebP';

/**
 * Обработка фото (TECH.md §5.3.8): формат — по содержимому, а не по расширению; поворот по EXIF,
 * ресайз до 1600 px без увеличения, WebP q82 и миниатюра 600 px. Метаданные (EXIF, GPS)
 * не переносятся: sharp сохраняет их только по withMetadata/keepMetadata — здесь их нет.
 */
export class SharpImageProcessor implements IImageProcessor {
  async process(input: Buffer): Promise<ProcessedImage> {
    if (input.length === 0) throw new ValidationError('Файл пустой');
    if (input.length > IMAGE_MAX_BYTES) throw new ValidationError('Фото больше 10 МБ');

    const format = await this.formatOf(input);
    if (!format || !ALLOWED_FORMATS.includes(format))
      throw new ValidationError(IMAGE_REJECTED_MESSAGE);

    const source = sharp(input, { limitInputPixels: MAX_INPUT_PIXELS }).rotate();
    const resize = (size: number) =>
      source
        .clone()
        .resize({ width: size, height: size, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: QUALITY });

    try {
      const full = await resize(FULL_SIZE).toBuffer({ resolveWithObject: true });
      const thumb = await resize(THUMB_SIZE).toBuffer();
      return { full: full.data, thumb, width: full.info.width, height: full.info.height };
    } catch {
      // повреждённый файл с верной сигнатурой
      throw new ValidationError(IMAGE_REJECTED_MESSAGE);
    }
  }

  async dimensions(input: Buffer): Promise<{ width: number; height: number }> {
    const { width, height } = await sharp(input).metadata();
    return { width, height };
  }

  private async formatOf(input: Buffer): Promise<string | undefined> {
    try {
      return (await sharp(input, { limitInputPixels: MAX_INPUT_PIXELS }).metadata()).format;
    } catch {
      return undefined;
    }
  }
}
