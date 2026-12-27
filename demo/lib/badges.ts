import type { BadgeTone } from "@/components/ui/display";
import type { Approval, Invoice, Player, Rsvp, Session, Staff } from "@/store/types";
import { selisihHari } from "./format";

export type BadgeDef = [BadgeTone, string];

export function invoiceBadge(i: Invoice, today: string): BadgeDef {
  if (i.status !== "paid" && i.proof) return ["info", "Bukti perlu dicek"];
  if (i.status === "overdue") return ["danger", `Terlambat ${selisihHari(i.due, today)} hr`];
  if (i.status === "pending") return ["warning", "Menunggu"];
  if (i.note?.startsWith("Beasiswa")) return ["brand", "Lunas · beasiswa"];
  if (i.note?.startsWith("Diskon saudara")) return ["success", "Lunas · diskon saudara"];
  return ["success", i.method === "Tunai" ? "Lunas · tunai" : "Lunas"];
}
export const STAFF_ROLE: Record<Staff["role"], BadgeDef> = { owner: ["brand", "Owner"], admin: ["green", "Admin"], coach: ["neutral", "Pelatih"] };
export const STAFF_STATUS: Record<Staff["status"], BadgeDef> = { active: ["success", "Aktif"], invited: ["warning", "Undangan terkirim"], expired: ["neutral", "Undangan kedaluwarsa"], inactive: ["neutral", "Nonaktif"] };
export const DOC_BADGE: Record<Player["documents"], BadgeDef> = {
  complete: ["success", "Lengkap"],
  missing_docs: ["warning", "Akta & KK belum"],
  missing_family_card: ["warning", "KK belum"],
  missing_birth_cert: ["warning", "Akta belum"],
  missing_photo: ["warning", "Foto belum"],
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
