import 'server-only';

import { access, mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';

/** Корень загрузок витрины: public/uploads → URL /uploads/… */
export const UPLOADS_DIR = join(process.cwd(), 'public', 'uploads');

/**
 * Хранилище файлов витрины (TECH.md §5.3.8). Пути — относительно корня хранилища,
 * например `products/12/abc-1600.webp`; наружу отдаётся публичный URL `/uploads/…`.
 */
export interface IFileStorage {
  save(relativePath: string, data: Buffer): Promise<string>;
  exists(relativePath: string): Promise<boolean>;
  /** null — файла нет */
  read(relativePath: string): Promise<Buffer | null>;
  /** Перенос внутри хранилища (папка назначения создаётся) */
  move(from: string, to: string): Promise<void>;
  remove(relativePath: string): Promise<void>;
  /** Файлы папки (без вложенных) с датой изменения; нет папки — пустой список */
  list(relativeDir: string): Promise<StoredFile[]>;
  publicUrl(relativePath: string): string;
}

export type StoredFile = { path: string; modifiedAt: Date };

export class LocalFileStorage implements IFileStorage {
  constructor(
    private readonly rootDir: string,
    private readonly publicPrefix = '/uploads',
  ) {}

  async save(relativePath: string, data: Buffer): Promise<string> {
    const target = this.resolveInsideRoot(relativePath);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, data);
    return this.publicUrl(relativePath);
  }

  async exists(relativePath: string): Promise<boolean> {
    try {
      await access(this.resolveInsideRoot(relativePath));
      return true;
    } catch {
      return false;
    }
  }

  async read(relativePath: string): Promise<Buffer | null> {
    try {
      return await readFile(this.resolveInsideRoot(relativePath));
    } catch {
      return null;
    }
  }

  async move(from: string, to: string): Promise<void> {
    const target = this.resolveInsideRoot(to);
    await mkdir(dirname(target), { recursive: true });
    await rename(this.resolveInsideRoot(from), target);
  }

  async remove(relativePath: string): Promise<void> {
    await rm(this.resolveInsideRoot(relativePath), { force: true });
  }

  async list(relativeDir: string): Promise<StoredFile[]> {
    const dir = this.resolveInsideRoot(relativeDir);
    let entries;
    try {
      entries = await readdir(dir, { withFileTypes: true });
    } catch {
      return [];
    }
    const files = entries.filter((entry) => entry.isFile());
    return Promise.all(
      files.map(async (entry) => ({
        path: join(relativeDir, entry.name).replaceAll('\\', '/'),
        modifiedAt: (await stat(join(dir, entry.name))).mtime,
      })),
    );
  }

  publicUrl(relativePath: string): string {
    return `${this.publicPrefix}/${relativePath.replaceAll('\\', '/')}`;
  }

  /** Защита от выхода за пределы корня (`../`, абсолютные пути). */
  private resolveInsideRoot(relativePath: string): string {
    const root = resolve(this.rootDir);
    const target = resolve(root, relativePath);
    const fromRoot = relative(root, target);
    if (!fromRoot || fromRoot.startsWith('..') || isAbsolute(fromRoot)) {
      throw new Error(`Путь вне хранилища: «${relativePath}»`);
    }
    return target;
  }
}
