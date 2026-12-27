import { useMemo } from "react";
import { kuFor, playStatus } from "@/lib/ku";
import { selectAcuan, useDemo, type DemoState } from "./index";
import type { Invoice, Player, SeedData, Session } from "./types";

/** Klub baru di hari pertama: hanya owner, belum ada data lain. */
function emptied(s: DemoState): DemoState {
  const none: Partial<SeedData> = {
    teams: [], players: [], registrations: [], competitions: [], sessions: [], rsvp: [], feePackages: [],
    invoices: [], paymentHistory: [], transactions: [], inventory: [], openingBalance: { ...s.openingBalance, amount: 0 }, approvals: [], assessments: [], sessionScores: [], announcements: [],
  };
  return {
    ...s,
    ...none,
    staff: s.staff.filter((u) => u.role === "owner"),
    club: { ...s.club, docs: undefined, locations: [], bankAccount: { ...s.club.bankAccount, status: "none" } },
  };
}

function derive(s: DemoState) {
  const acuan = selectAcuan(s);
  const teamById = new Map(s.teams.map((t) => [t.id, t]));
  const playerById = new Map(s.players.map((p) => [p.id, p]));
  const staffById = new Map(s.staff.map((u) => [u.id, u]));
  const guardianById = new Map(s.guardians.map((g) => [g.id, g]));
  const active = s.players.filter((p) => p.status === "active");
  const ku = (p: Player) => kuFor(p.dob, acuan, s.kuRule);
  return {
    today: s._meta.today,
    period: s._meta.today.slice(0, 7),
    acuan,
    primary: s.competitions.find((c) => c.status === "primary"),
    active,
    ku,
    playStatus: (p: Player) => playStatus(ku(p), p.teamId ? teamById.get(p.teamId) : undefined),
    team: (id?: string | null) => (id ? teamById.get(id) : undefined),
    player: (id: string) => playerById.get(id),
    staffer: (id: string) => staffById.get(id),
    guardian: (p: Player) => guardianById.get(p.guardianIds[0]),
    members: (teamId: string) => active.filter((p) => p.teamId === teamId || p.playDownTeamId === teamId),
    location: (id?: string) => s.club.locations.find((l) => l.id === id),
    pkg: (id: string) => s.feePackages.find((f) => f.id === id),
    rsvpCount: (sessionId: string) => {
      const c = { yes: 0, excused: 0, sick: 0, pending: 0 };
      for (const r of s.rsvp) if (r.sessionId === sessionId && playerById.get(r.playerId)?.status === "active") c[r.status]++;
      return c;
    },
    /** Tagihan bulan berjalan; pemain baru memakai tagihan pendaftarannya. */
    currentInvoice: (playerId: string): Invoice | undefined => {
      const mine = s.invoices.filter((i) => i.playerId === playerId && i.period === s._meta.today.slice(0, 7));
      return mine.find((i) => i.packageId !== "fee_reg_once") ?? mine[0];
    },
    kids: active.filter((p) => p.guardianIds.includes(s.demoUsers.parent.guardianId)),
    coachTeams: s.teams.filter((t) => t.coachId === s.demoUsers.coach),
    pendingApprovals: s.approvals.filter((a) => a.status === "pending"),
    /** Bukti transfer yang belum dicek admin. */
    proofs: s.invoices.filter((i) => i.status !== "paid" && i.proof),
  };
}

export type View = DemoState & ReturnType<typeof derive>;

export const buildView = (s: DemoState): View => ({ ...s, ...derive(s) });

/** State + data turunan. Saat "Tampilkan state kosong" aktif, koleksinya dikosongkan tanpa menyentuh store. */
export function useView(): View {
  const s = useDemo();
  return useMemo(() => buildView(s.emptyStateDemo ? emptied(s) : s), [s]);
}

export function sessionTitle(v: View, x: Session) {
  const team = v.team(x.teamId);
  if (x.type === "holiday") return x.title ?? "Libur";
  if (x.type === "match") return x.title ?? `Pertandingan ${team?.name ?? ""}`;
  return `Latihan ${team?.name ?? ""}`;
}
export const byTime = (a: Session, b: Session) => `${a.date}${a.start ?? ""}`.localeCompare(`${b.date}${b.start ?? ""}`);
