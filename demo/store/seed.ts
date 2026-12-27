import raw from "@/mock/seed.json";
import type { Notification, Player, SeedData } from "./types";

/** Kabar lama untuk orang tua demo, sesuai data di seed. Sudah dibaca agar tanda baru hanya muncul selama demo. */
export const STARTER_NOTIFICATIONS: Notification[] = [
  { id: "n1", text: "Jadwal uji tanding KU12: Sabtu, 9 Okt pukul 08.00", href: "/ortu/jadwal", at: "2027-10-03T09:00" },
  { id: "n2", text: "Pembayaran diterima: Iuran Okt Zahra Fauziah Rp255.000", href: "/ortu/kuitansi/h1", at: "2027-10-01T10:20" },
  { id: "n3", text: "Tagihan baru: Iuran Okt Ahmad Fauzan Rp450.000", href: "/ortu/pembayaran", at: "2027-10-01T07:00" },
  { id: "n4", text: "Rapor September 2027 Ahmad Fauzan tersedia", href: "/ortu/rapor", at: "2027-09-30T18:15" },
].map((n) => ({ ...n, role: "parent", read: true }));

/** Salinan baru data awal, tanpa field turunan (ku, usia, playStatus) dari generator. */
export function freshSeed(): SeedData {
  const seed = structuredClone(raw) as unknown as SeedData;
  return {
    _meta: seed._meta,
    club: seed.club,
    staff: seed.staff,
    teams: seed.teams,
    players: seed.players.map(
      (p): Player => ({
        id: p.id,
        name: p.name,
        initials: p.initials,
        sex: p.sex,
        dob: p.dob,
        teamId: p.teamId,
        position: p.position,
        number: p.number,
        guardianIds: p.guardianIds,
        documents: p.documents,
        school: p.school,
        medical: p.medical,
        attendance30d: p.attendance30d,
        joinedAt: p.joinedAt,
        status: p.status,
      }),
    ),
    guardians: seed.guardians,
    registrations: seed.registrations.map((r) => ({ ...r, status: "pending" })),
    competitions: seed.competitions,
    sessions: seed.sessions,
    rsvp: seed.rsvp,
    feePackages: seed.feePackages,
    discounts: seed.discounts,
    invoices: seed.invoices,
    paymentHistory: seed.paymentHistory,
    transactions: seed.transactions,
    inventory: seed.inventory,
    openingBalance: seed.openingBalance,
    approvals: seed.approvals,
    importPreview: seed.importPreview,
    skillAspects: seed.skillAspects,
    assessments: seed.assessments,
    sessionScores: seed.sessionScores,
    announcements: seed.announcements,
    demoUsers: seed.demoUsers,
  };
}
