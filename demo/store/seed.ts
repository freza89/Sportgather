import raw from "@/mock/seed.json";
import type { Player, SeedData } from "./types";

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
    payouts: seed.payouts,
    transactions: seed.transactions,
    openingBalance: seed.openingBalance,
    approvals: seed.approvals,
    importPreview: seed.importPreview,
    skillAspects: seed.skillAspects,
    assessments: seed.assessments,
    announcements: seed.announcements,
    demoUsers: seed.demoUsers,
  };
}
