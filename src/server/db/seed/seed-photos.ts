import 'server-only';

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/** Настоящие фото для сида (docs/image-prompts.md): categories/{slug}.webp */
export const SEED_PHOTOS_DIR = join(process.cwd(), 'src', 'server', 'db', 'seed', 'photos');

/** Настоящие фото для сида. Где фото ещё нет, сид генерирует плейсхолдер. */
export interface ISeedPhotos {
  /** null — фото категории нет */
  category(slug: string): Promise<Buffer | null>;
}

export class LocalSeedPhotos implements ISeedPhotos {
  constructor(private readonly rootDir: string) {}

  category(slug: string): Promise<Buffer | null> {
    return this.read(join('categories', `${slug}.webp`));
  }

  /** Нет файла — null; другие ошибки (нет доступа и т. п.) не прячем за плейсхолдером. */
  private async read(relativePath: string): Promise<Buffer | null> {
    try {
      return await readFile(join(this.rootDir, relativePath));
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return null;
      throw error;
    }
  }
}
