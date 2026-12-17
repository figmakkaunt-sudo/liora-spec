import 'server-only';

export interface ILogger {
  info(message: string, meta?: unknown): void;
  warn(message: string, meta?: unknown): void;
  /** Стек и детали — только в серверный лог, пользователю не отдаются (TECH.md §9.12) */
  error(message: string, error?: unknown): void;
}

/* eslint-disable no-console -- логгер — единственное место вывода в консоль сервера */
export class ConsoleLogger implements ILogger {
  info(message: string, meta?: unknown): void {
    if (meta === undefined) console.info(`[liora] ${message}`);
    else console.info(`[liora] ${message}`, meta);
  }

  warn(message: string, meta?: unknown): void {
    if (meta === undefined) console.warn(`[liora] ${message}`);
    else console.warn(`[liora] ${message}`, meta);
  }

  error(message: string, error?: unknown): void {
    if (error === undefined) console.error(`[liora] ${message}`);
    else console.error(`[liora] ${message}`, error);
  }
}
/* eslint-enable no-console */
