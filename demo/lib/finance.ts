import type { Transaction } from "@/store/types";
import type { View } from "@/store/view";

/** Kategori contoh [BELUM FINAL]: ubah hanya di sini. */
export const CATEGORIES = {
  in: ["Pendaftaran", "Sponsor", "Jersey & merchandise", "Lainnya"],
  out: ["Honor pelatih", "Sewa lapangan", "Perlengkapan", "Kompetisi", "Operasional", "Langganan aplikasi", "Lainnya"],
};
export const METHODS = ["Transfer bank", "Tunai", "QRIS"];

/** `auto`: dihitung dari tagihan pemain, jadi tidak bisa diubah di buku kas. */
export type LedgerRow = Transaction & { auto?: boolean };

/** Buku kas lengkap: catatan manual + iuran yang lunas (digabung per hari). */
export function ledger(v: View): LedgerRow[] {
  const groups = new Map<string, LedgerRow & { count: number }>();
  for (const i of v.invoices) {
    if (i.status !== "paid" || !i.paidAt) continue;
    const cash = i.method === "Tunai";
    const category = i.packageId === "fee_reg_once" ? "Pendaftaran" : "Iuran";
    const key = `${i.paidAt}-${category}-${cash}`;
    const g = groups.get(key) ?? { id: key, date: i.paidAt, type: "in", category, desc: "", amount: 0, method: cash ? "Tunai" : "Transfer bank", auto: true, count: 0 };
    groups.set(key, { ...g, amount: g.amount + i.amount, count: g.count + 1 });
  }
  return [
    ...v.transactions,
    ...[...groups.values()].map(({ count, ...g }) => ({ ...g, desc: `${g.category} ${g.method === "Tunai" ? "tunai" : "transfer"}, ${count} pembayaran` })),
  ].sort((a, b) => b.date.localeCompare(a.date));
}

export const sumOf = (rows: LedgerRow[], type: "in" | "out") => rows.reduce((n, r) => (r.type === type ? n + r.amount : n), 0);

export function monthFlow(rows: LedgerRow[], period: string) {
  const r = rows.filter((x) => x.date.startsWith(period));
  return { period, in: sumOf(r, "in"), out: sumOf(r, "out") };
}

export function byCategory(rows: LedgerRow[], type: "in" | "out") {
  const m = new Map<string, number>();
  for (const r of rows) if (r.type === type) m.set(r.category, (m.get(r.category) ?? 0) + r.amount);
  return [...m].map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount);
}

/** Enam bulan terakhir sampai `period`. */
export function lastMonths(period: string, n = 6) {
  const [y, m] = period.split("-").map(Number);
  return Array.from({ length: n }, (_, i) => new Date(Date.UTC(y, m - n + i, 1)).toISOString().slice(0, 7));
}

/** Saldo sekarang = saldo awal + semua uang masuk - semua uang keluar. */
export const balance = (v: View, rows: LedgerRow[]) => v.openingBalance.amount + sumOf(rows, "in") - sumOf(rows, "out");

/** Catatan manual wajib punya bukti; iuran otomatis buktinya ada di tagihan pemain. */
export const lacksProof = (r: LedgerRow) => !r.auto && !r.proof;

/** Laporan dari awal bulan `from` sampai akhir bulan `to`, transaksi terlama di atas. */
export function financeReport(v: View, all: LedgerRow[], from: string, to: string) {
  const rows = all.filter((r) => r.date.slice(0, 7) >= from && r.date.slice(0, 7) <= to).toReversed();
  const opening = balance(v, all.filter((r) => r.date.slice(0, 7) < from));
  return { rows, opening, in: byCategory(rows, "in"), out: byCategory(rows, "out"), totalIn: sumOf(rows, "in"), totalOut: sumOf(rows, "out"), closing: balance(v, all.filter((r) => r.date.slice(0, 7) <= to)), noProof: rows.filter(lacksProof).length };
}
