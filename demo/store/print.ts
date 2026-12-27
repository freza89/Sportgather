import { create } from "zustand";
import type { Cell } from "@/lib/csv";

export interface PrintSheet {
  title: string;
  sub: string;
  /** Ringkasan di atas tabel. */
  summary?: [string, string][];
  headers: string[];
  rows: Cell[][];
}

export const usePrint = create<{ sheet: PrintSheet | null }>(() => ({ sheet: null }));

/** Menampilkan lembar cetak ringkas lalu membuka dialog cetak (simpan sebagai PDF). */
export function printSheet(sheet: PrintSheet) {
  usePrint.setState({ sheet });
  window.addEventListener("afterprint", () => usePrint.setState({ sheet: null }), { once: true });
  setTimeout(() => window.print(), 150);
}
