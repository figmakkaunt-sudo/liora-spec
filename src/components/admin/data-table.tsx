import type { ReactNode } from 'react';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

export type DataTableColumn<T> = {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  /** Классы ячеек колонки: ширина, выравнивание */
  className?: string;
};

type DataTableProps<T> = {
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string | number;
  /** Что показать, если строк нет */
  empty: ReactNode;
  /** Подпись таблицы для скринридеров */
  caption: string;
  rowClassName?: (row: T) => string | undefined;
  /** Минимальная ширина таблицы — для узких колонок страницы (по умолчанию 48rem) */
  tableClassName?: string;
};

/**
 * Таблица админки (TECH.md §8.3: один DataTable с конфигурацией колонок). На узких экранах —
 * горизонтальная прокрутка (TECH.md §4.11 это допускает).
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty,
  caption,
  rowClassName,
  tableClassName,
}: DataTableProps<T>) {
  return (
    <div className="rounded-lg border border-border-subtle bg-bg">
      <Table className={cn('min-w-[48rem]', tableClassName)}>
        <caption className="sr-only">{caption}</caption>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((column) => (
              <TableHead key={column.key} className={cn('text-text-muted', column.className)}>
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columns.length} className="py-12 text-center text-text-muted">
                {empty}
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => (
              <TableRow key={rowKey(row)} className={rowClassName?.(row)}>
                {columns.map((column) => (
                  <TableCell key={column.key} className={column.className}>
                    {column.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
