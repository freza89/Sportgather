import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface Column<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  align?: "left" | "right";
  width?: number | string;
}

export function Table<T>({ caption, columns, rows, rowKey, empty, onRowClick }: {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  empty?: ReactNode;
  /** Klik baris; sediakan juga tautan/tombol di sel agar bisa dipakai lewat keyboard. */
  onRowClick?: (row: T) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-card border border-line bg-surface">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-canvas">
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" style={{ width: c.width }} className={cn("t-caption-bold h-[37px] px-4 text-ink-2", c.align === "right" && "text-right")}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} onClick={onRowClick && (() => onRowClick(row))} className={cn("border-t border-line", onRowClick && "cursor-pointer hover:bg-canvas")}>
              {columns.map((c) => (
                <td key={c.key} className={cn("t-body h-[60px] px-4 py-2", c.align === "right" && "text-right")}>{c.cell(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && empty}
    </div>
  );
}
