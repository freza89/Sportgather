import { PLANS } from "@/lib/constants";
import { samarkanRekening, sapaan } from "@/lib/format";
import { useDemo } from "../index";
import type { Approval, Competition, KuRule, Role, Staff } from "../types";
import { buildView } from "../view";

const view = () => buildView(useDemo.getState());
const HELD = "Rekening baru sedang diverifikasi (1–2 hari kerja)";

const requester = (a: Approval): [Role, string] =>
  a.type === "data_deletion" ? ["parent", "/ortu/profil"] : a.by.startsWith("Coach") ? ["coach", "/pelatih/tim"] : a.type === "bank_change" ? ["admin", "/admin/laporan"] : ["admin", "/admin/tim"];

export function approve(id: string) {
  const a = useDemo.getState().approvals.find((x) => x.id === id);
  if (!a) return;
  useDemo.setState((s) => ({
    approvals: s.approvals.map((x) => (x.id === id ? { ...x, status: "approved" } : x)),
    ...(a.type === "bank_change" && a.to
      ? {
          club: { ...s.club, bankAccount: { bank: a.to.bank, last4: a.to.last4, holder: a.to.holder, status: "pending" as const } },
          payouts: s.payouts.map((p) => (p.status === "scheduled" ? { ...p, status: "held" as const, heldReason: HELD } : p)),
        }
      : {}),
    ...(a.type === "play_down" ? { players: s.players.map((p) => (p.id === a.playerId ? { ...p, playDownTeamId: a.toTeamId } : p)) } : {}),
    ...(a.type === "scholarship" ? { players: s.players.map((p) => (p.id === a.playerId ? { ...p, scholarship: 50 } : p)) } : {}),
  }));
  const s = useDemo.getState();
  s.addAudit({ actor: "Rizky Ramadhan", action: "Setujui permintaan", target: a.title });
  s.notify(requester(a)[0], `Disetujui owner: ${a.title}`, requester(a)[1]);
}

export function reject(id: string, reason: string) {
  const a = useDemo.getState().approvals.find((x) => x.id === id);
  if (!a) return;
  useDemo.setState((s) => ({
    approvals: s.approvals.map((x) => (x.id === id ? { ...x, status: "rejected", rejectReason: reason } : x)),
    club: a.type === "bank_change" ? { ...s.club, bankAccount: { ...s.club.bankAccount, status: "verified" } } : s.club,
  }));
  const s = useDemo.getState();
  s.addAudit({ actor: "Rizky Ramadhan", action: "Tolak permintaan", target: `${a.title} · ${reason}` });
  s.notify(requester(a)[0], `Ditolak owner: ${a.title} (${reason})`, requester(a)[1]);
}

/** Urungkan keputusan; tidak tersedia untuk ganti rekening. */
export const undoDecision = (id: string) =>
  useDemo.setState((s) => {
    const a = s.approvals.find((x) => x.id === id);
    return {
      approvals: s.approvals.map((x) => (x.id === id ? { ...x, status: "pending", rejectReason: undefined } : x)),
      players: a?.playerId
        ? s.players.map((p) => (p.id !== a.playerId ? p : a.type === "play_down" ? { ...p, playDownTeamId: undefined } : a.type === "scholarship" ? { ...p, scholarship: undefined } : p))
        : s.players,
    };
  });

export function addApproval(a: Omit<Approval, "id" | "status" | "ago">) {
  useDemo.setState((s) => ({ approvals: [{ ...a, id: `ap-${crypto.randomUUID().slice(0, 8)}`, status: "pending", ago: "baru saja" }, ...s.approvals] }));
  useDemo.getState().notify("owner", `Butuh persetujuan: ${a.title}`, "/owner/persetujuan");
}

export function requestBankChange(to: { bank: string; number: string; holder: string }, by: string) {
  const { club } = useDemo.getState();
  useDemo.setState((s) => ({
    approvals: s.approvals.filter((a) => !(a.type === "bank_change" && a.status === "pending")),
    club: { ...s.club, bankAccount: { ...s.club.bankAccount, status: "pending" } },
  }));
  const last4 = to.number.slice(-4);
  addApproval({
    type: "bank_change",
    title: "Ganti rekening penerimaan",
    by,
    reason: `Diajukan dari Pengaturan klub ke ${to.bank} ${samarkanRekening(last4)}.`,
    from: { bank: club.bankAccount.bank, last4: club.bankAccount.last4, holder: club.bankAccount.holder },
    to: { bank: to.bank, last4, holder: to.holder, nameMatch: to.holder.trim().toLowerCase() === club.name.toLowerCase() },
  });
}

/** Simulasi: verifikasi rekening selesai, dana yang ditahan kembali terjadwal. */
export const finishBankVerification = () =>
  useDemo.setState((s) => ({
    club: { ...s.club, bankAccount: { ...s.club.bankAccount, status: "verified" } },
    payouts: s.payouts.map((p) => (p.status === "held" ? { ...p, status: "scheduled", heldReason: undefined } : p)),
  }));

export const updateClub = (change: { name: string; city: string; founded: number }) => useDemo.setState((s) => ({ club: { ...s.club, ...change } }));

export const addLocation = (l: { name: string; address: string; courts: number }) =>
  useDemo.setState((s) => ({ club: { ...s.club, locations: [...s.club.locations, { ...l, id: `loc_${crypto.randomUUID().slice(0, 8)}` }] } }));
export const toggleLocation = (id: string) =>
  useDemo.setState((s) => ({ club: { ...s.club, locations: s.club.locations.map((l) => (l.id === id ? { ...l, inactive: !l.inactive } : l)) } }));
export const removeLocation = (id: string) =>
  useDemo.setState((s) => ({ club: { ...s.club, locations: s.club.locations.filter((l) => l.id !== id) } }));

function sendInvite(u: Staff) {
  const s = useDemo.getState();
  s.pushWa({ to: u.phone, toName: u.name, kind: "invite", text: `Halo ${sapaan(u.name)}, Anda diundang bergabung ke ${s.club.name}. Undangan berlaku 7 hari: app.sportgather.example/undangan/${u.id}` });
}
export function inviteStaff(input: { name: string; phone: string; role: "admin" | "coach"; teamId?: string }) {
  const id = `u_${crypto.randomUUID().slice(0, 8)}`;
  const initials = input.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const u: Staff = { id, name: input.name, initials, role: input.role, phone: input.phone, status: "invited" };
  useDemo.setState((s) => ({
    staff: [...s.staff, u],
    teams: input.teamId ? s.teams.map((t) => (t.id === input.teamId ? { ...t, coachId: id } : t)) : s.teams,
  }));
  sendInvite(u);
}
export function resendInvite(id: string) {
  updateStaff(id, { status: "invited" });
  const u = useDemo.getState().staff.find((x) => x.id === id);
  if (u) sendInvite(u);
}
export const updateStaff = (id: string, change: Partial<Pick<Staff, "role" | "status">>) =>
  useDemo.setState((s) => ({ staff: s.staff.map((u) => (u.id === id ? { ...u, ...change } : u)) }));

export function changePlan(name: string) {
  const plan = PLANS.find((p) => p.name === name);
  if (!plan || plan.price === null) return;
  const { price, maxAthletes, maxCoaches } = plan;
  useDemo.setState((s) => ({ club: { ...s.club, plan: { ...s.club.plan, name, price, maxAthletes, maxCoaches } } }));
}

export function applyKuRule(rule: KuRule) {
  const s = useDemo.getState();
  s.setKuRule(rule);
  s.addAudit({ actor: "Dewi Lestari", action: "Ganti aturan KU", target: rule === "MAX_N" ? "Maksimal N tahun" : "Di bawah N tahun" });
}
export const setPrimaryCompetition = (id: string) =>
  useDemo.setState((s) => ({
    competitions: s.competitions.map((c) =>
      c.id === id ? { ...c, status: "primary" } : c.status === "primary" ? { ...c, status: c.acuan < s._meta.today ? "done" : "registration" } : c,
    ),
  }));
export const addCompetition = (c: Omit<Competition, "id" | "status" | "teams">) =>
  useDemo.setState((s) => ({ competitions: [...s.competitions, { ...c, id: `c_${crypto.randomUUID().slice(0, 8)}`, teams: 0, status: "registration" }] }));

export const updateSeason = (change: { name: string; start: string; end: string }) =>
  useDemo.setState((s) => ({ club: { ...s.club, season: { ...s.club.season, ...change } } }));

export const atPlanLimit = () => {
  const v = view();
  return v.active.length >= v.club.plan.maxAthletes;
};

/** Akhir pendaftaran klub (OW-01). Rekening boleh dilewati. */
export function registerClub(f: { name: string; city: string; locations: { name: string; address: string; courts: number }[]; bank: { bank: string; number: string; holder: string } | null }) {
  updateClub({ name: f.name, city: f.city, founded: useDemo.getState().club.founded });
  const known = new Set(useDemo.getState().club.locations.map((l) => l.name));
  f.locations.filter((l) => !known.has(l.name)).forEach(addLocation);
  const { bank } = f;
  if (bank) useDemo.setState((s) => ({ club: { ...s.club, bankAccount: { bank: bank.bank, last4: bank.number.slice(-4), holder: bank.holder, status: "verified" } } }));
}
