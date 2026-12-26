export type Cell = string | number | null | undefined;

/** Unduh CSV yang langsung terbaca Excel (BOM UTF-8, pemisah titik koma sesuai lokal Indonesia). */
export function downloadCsv(filename: string, headers: string[], rows: Cell[][]) {
  const esc = (v: Cell) => {
    const s = String(v ?? "");
    return /[;"\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  const text = [headers, ...rows].map((r) => r.map(esc).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
