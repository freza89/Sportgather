import type { InventoryItem } from "@/store/types";
import type { View } from "@/store/view";
import { tambahHari } from "./format";

/** Kategori contoh [BELUM FINAL]: ubah hanya di sini. */
export const ITEM_CATEGORIES = ["Bola", "Jersey & rompi", "Alat latihan", "Perlengkapan tanding", "Kesehatan", "Lainnya"];

export const onLoan = (i: InventoryItem) => i.loans.reduce((n, l) => n + l.qty, 0);
/** `good` termasuk yang sedang dipinjam. */
export const available = (i: InventoryItem) => i.good - onLoan(i);
export const isLow = (i: InventoryItem) => i.good < i.min;

export type StockChange = "in" | "broken" | "fixed" | "lost" | "discard";
export const STOCK_CHANGES: { value: StockChange; label: string }[] = [
  { value: "in", label: "Barang masuk" },
  { value: "broken", label: "Menjadi rusak" },
  { value: "fixed", label: "Selesai diperbaiki" },
  { value: "lost", label: "Hilang" },
  { value: "discard", label: "Barang rusak dibuang" },
];
/** Jumlah terbanyak yang masuk akal untuk tiap perubahan. */
export const stockLimit = (i: InventoryItem, k: StockChange) => (k === "in" ? 999 : k === "broken" || k === "lost" ? available(i) : i.damaged);
export function applyStock(i: InventoryItem, k: StockChange, n: number): InventoryItem {
  const good = i.good + (k === "in" || k === "fixed" ? n : k === "broken" || k === "lost" ? -n : 0);
  const damaged = i.damaged + (k === "broken" ? n : k === "fixed" || k === "discard" ? -n : 0);
  return { ...i, good, damaged };
}

export const facilitiesInRepair = (v: View) => v.club.locations.flatMap((l) => l.facilities.filter((f) => f.status === "repair"));

/** Sesi yang belum berlangsung di satu lokasi, hari ini sampai 6 hari ke depan. */
export const sessionsAhead = (v: View, locationId: string) =>
  v.sessions.filter((x) => x.locationId === locationId && (x.status === "scheduled" || x.status === "ongoing") && x.date >= v.today && x.date < tambahHari(v.today, 7)).length;
