import type { BadgeTone } from "@/components/ui/display";
import type { Approval, Invoice, Payout, Player, Rsvp, Session } from "@/store/types";
import { selisihHari } from "./format";

export type BadgeDef = [BadgeTone, string];

export function invoiceBadge(i: Invoice, today: string): BadgeDef {
  if (i.status === "overdue") return ["danger", `Terlambat ${selisihHari(i.due, today)} hr`];
  if (i.status === "pending") return ["warning", "Menunggu"];
  if (i.note?.startsWith("Beasiswa")) return ["brand", "Lunas · beasiswa"];
  if (i.note?.startsWith("Diskon saudara")) return ["success", "Lunas · diskon saudara"];
  return ["success", i.method === "Tunai" ? "Lunas · tunai" : "Lunas"];
}
export const DOC_BADGE: Record<Player["documents"], BadgeDef> = {
  complete: ["success", "Lengkap"],
  missing_birth_cert: ["warning", "Akta belum"],
  missing_photo: ["warning", "Foto belum"],
};
export const PAYOUT_BADGE: Record<Payout["status"], BadgeDef> = {
  scheduled: ["green", "Terjadwal"],
  processing: ["info", "Diproses"],
  paid: ["success", "Tersalurkan"],
  held: ["warning", "Ditahan"],
  failed: ["danger", "Gagal"],
};
export const APPROVAL_KIND: Record<Approval["type"], string> = { bank_change: "Rekening", play_down: "KU", scholarship: "Iuran", data_deletion: "Privasi" };
export const RSVP_BADGE: Record<Rsvp["status"], BadgeDef> = {
  yes: ["success", "Hadir"],
  excused: ["warning", "Izin"],
  sick: ["info", "Sakit"],
  pending: ["warning", "Belum dijawab"],
};
export function sessionBadge(x: Session, present: number, queued: boolean): BadgeDef {
  if (x.status === "done") return ["success", `Selesai · ${present} hadir`];
  if (queued) return ["warning", "Menunggu sinkron"];
  if (x.status === "cancelled") return ["neutral", "Dibatalkan"];
  return x.status === "ongoing" ? ["green", "Berjalan"] : ["neutral", "Belum mulai"];
}
