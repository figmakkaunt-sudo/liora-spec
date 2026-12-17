import type { ReactNode } from 'react';

type ContentTableProps = {
  caption: string;
  head: readonly string[];
  rows: readonly { key: string; cells: readonly ReactNode[] }[];
  /** Номера колонок с числами — по правому краю */
  numeric?: readonly number[];
};

/** Таблица на контентной странице: тонкие линии бренда; на узком экране прокручивается внутри. */
export function ContentTable({ caption, head, rows, numeric = [] }: ContentTableProps) {
  const align = (index: number) => (numeric.includes(index) ? 'text-right' : 'text-left');
  return (
    <div className="max-w-full overflow-x-auto">
      <table className="w-full min-w-[20rem] border-collapse">
        <caption className="mb-3 text-left text-caption text-text-muted">{caption}</caption>
        <thead>
          <tr className="border-b border-border">
            {head.map((title, index) => (
              <th
                key={title}
                scope="col"
                className={`px-3 py-2.5 font-normal text-text-muted first:pl-0 last:pr-0 ${align(index)}`}
              >
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-b border-border-subtle">
              {row.cells.map((cell, index) => (
                <td
                  key={head[index] ?? index}
                  className={`px-3 py-2.5 align-top first:pl-0 last:pr-0 ${align(index)}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
