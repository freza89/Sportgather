import type { View } from "@/store/view";
import { ledger } from "./finance";
import { rupiah, tanggalPendek } from "./format";

export interface Activity { id: string; kind: "in" | "out" | "other"; title: string; sub: string; when: string; sort: string }

/** Kejadian terbaru: tindakan selama demo (berjam) dan baris buku kas (per hari). */
export function recentActivity(v: View, n = 6): Activity[] {
  // Melihat dokumen bukan perubahan; pencatatan kas sudah muncul sebagai baris buku kas.
  const log = v.emptyStateDemo ? [] : v.auditLog.filter((a) => a.action !== "Lihat dokumen" && !a.action.startsWith("Catat pe"));
  return [
    ...log.map((a, i) => ({ id: `a${log.length - i}`, kind: "other" as const, title: a.action, sub: `${a.target} · oleh ${a.actor}`, when: a.at.slice(11, 16).replace(":", "."), sort: a.at })),
    ...ledger(v).map((r) => ({ id: r.id, kind: r.type, title: `${r.category} ${r.type === "in" ? "diterima" : "dibayar"}`, sub: `${r.desc} · ${rupiah(r.amount)}`, when: r.date === v.today ? "Hari ini" : tanggalPendek(r.date), sort: r.date })),
  ].sort((a, b) => b.sort.localeCompare(a.sort)).slice(0, n);
}
