import type { Transaction } from "@/store/types";
import type { View } from "@/store/view";
import { MIDTRANS_FEE_RATE, PLATFORM_FEE } from "./constants";

/** Kategori contoh [BELUM FINAL]: ubah hanya di sini. */
export const CATEGORIES = {
  in: ["Pendaftaran", "Sponsor", "Jersey & merchandise", "Lainnya"],
  out: ["Honor pelatih", "Sewa lapangan", "Perlengkapan", "Kompetisi", "Operasional", "Langganan aplikasi", "Lainnya"],
};
export const METHODS = ["Transfer bank", "Tunai", "QRIS"];

/** `auto`: dihitung dari tagihan pemain, jadi tidak bisa diubah di buku kas. */
export type LedgerRow = Transaction & { auto?: boolean };

/** Buku kas lengkap: catatan manual + iuran yang lunas (digabung per hari) + potongan transaksi online. */
export function ledger(v: View): LedgerRow[] {
  const groups = new Map<string, LedgerRow & { count: number }>();
  const fees = new Map<string, { date: string; amount: number; count: number }>();
  for (const i of v.invoices) {
    if (i.status !== "paid" || !i.paidAt) continue;
    const cash = i.method === "Tunai";
    const category = i.packageId === "fee_reg_once" ? "Pendaftaran" : "Iuran";
    const key = `${i.paidAt}-${category}-${cash}`;
    const g = groups.get(key) ?? { id: key, date: i.paidAt, type: "in", category, desc: "", amount: 0, method: cash ? "Tunai" : "Online", auto: true, count: 0 };
    groups.set(key, { ...g, amount: g.amount + i.amount, count: g.count + 1 });
    if (cash) continue;
    const month = i.paidAt.slice(0, 7);
    const f = fees.get(month) ?? { date: i.paidAt, amount: 0, count: 0 };
    fees.set(month, { date: f.date > i.paidAt ? f.date : i.paidAt, amount: f.amount + Math.round(i.amount * MIDTRANS_FEE_RATE) + PLATFORM_FEE, count: f.count + 1 });
  }
  return [
    ...v.transactions,
    ...[...groups.values()].map(({ count, ...g }) => ({ ...g, desc: `${g.category} ${g.method === "Tunai" ? "tunai" : "online"}, ${count} pembayaran` })),
    ...[...fees].map(([m, f]): LedgerRow => ({ id: `biaya-${m}`, date: f.date, type: "out", category: "Biaya transaksi", desc: `Midtrans & fee platform, ${f.count} transaksi`, amount: f.amount, method: "Dipotong otomatis", auto: true })),
    ...v.payouts.flatMap((p): LedgerRow[] => (p.withdrawFee ? [{ id: `cair-${p.id}`, date: p.date, type: "out", category: "Biaya transaksi", desc: "Biaya pencairan sebelum jadwal", amount: p.withdrawFee, method: "Dipotong otomatis", auto: true }] : [])),
  ].sort((a, b) => b.date.localeCompare(a.date));
}

export const sumOf = (rows: LedgerRow[], type: "in" | "out") => rows.reduce((n, r) => (r.type === type ? n + r.amount : n), 0);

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

/** Saldo sekarang = saldo awal + semua uang masuk - semua uang keluar. `waiting` belum sampai di rekening. */
export function balance(v: View, rows: LedgerRow[]) {
  const total = v.openingBalance.amount + sumOf(rows, "in") - sumOf(rows, "out");
  const waiting = v.waitingPayout?.net ?? 0;
  return { total, waiting, available: total - waiting };
}
