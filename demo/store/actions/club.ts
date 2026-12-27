import { PLANS } from "@/lib/constants";
import { inisial, samarkanRekening, sapaan } from "@/lib/format";
import { actor, useDemo } from "../index";
import type { Approval, Club, ClubDoc, Competition, KuRule, Role, Staff } from "../types";
import { buildView } from "../view";

const view = () => buildView(useDemo.getState());

const requester = (a: Approval): [Role, string] =>
  a.type === "data_deletion" ? ["parent", "/ortu/profil"] : a.by.startsWith("Coach") ? ["coach", "/pelatih/tim"] : a.type === "bank_change" ? ["admin", "/admin/laporan"] : ["admin", "/admin/tim"];

export function approve(id: string) {
  const a = useDemo.getState().approvals.find((x) => x.id === id);
  if (!a) return;
  useDemo.setState((s) => ({
    approvals: s.approvals.map((x) => (x.id === id ? { ...x, status: "approved" } : x)),
    ...(a.type === "bank_change" && a.to
      ? {
          club: { ...s.club, bankAccount: { bank: a.to.bank, number: a.to.number, last4: a.to.last4, holder: a.to.holder, status: "verified" as const } },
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

/** Mengembalikan true bila langsung berlaku: pengaju adalah owner, kecuali ganti rekening yang tetap lewat OTP. */
export function addApproval(a: Omit<Approval, "id" | "status" | "ago">) {
  const id = `ap-${crypto.randomUUID().slice(0, 8)}`;
  useDemo.setState((s) => ({ approvals: [{ ...a, id, status: "pending", ago: "baru saja" }, ...s.approvals] }));
  if (useDemo.getState().role === "owner" && a.type !== "bank_change") {
    approve(id);
    return true;
  }
  useDemo.getState().notify("owner", `Butuh persetujuan: ${a.title}`, "/owner/persetujuan");
  return false;
}

export function requestBankChange(to: { bank: string; number: string; holder: string }, by: string) {
  const { club } = useDemo.getState();
  useDemo.setState((s) => ({
    approvals: s.approvals.filter((a) => !(a.type === "bank_change" && a.status === "pending")),
  }));
  const last4 = to.number.slice(-4);
  addApproval({
    type: "bank_change",
    title: "Ganti rekening penerimaan",
    by,
    reason: `Diajukan dari Pengaturan klub ke ${to.bank} ${samarkanRekening(last4)}.`,
    from: { bank: club.bankAccount.bank, number: club.bankAccount.number, last4: club.bankAccount.last4, holder: club.bankAccount.holder },
    to: { bank: to.bank, number: to.number, last4, holder: to.holder, nameMatch: to.holder.trim().toLowerCase() === club.name.toLowerCase() },
  });
}

export function saveClubDoc(type: string, doc: ClubDoc) {
  useDemo.setState((s) => ({ club: { ...s.club, docs: { ...s.club.docs, [type]: doc } } }));
  useDemo.getState().addAudit({ actor: actor().name, action: "Simpan dokumen klub", target: type });
}
export function removeClubDoc(type: string) {
  useDemo.setState((s) => ({ club: { ...s.club, docs: Object.fromEntries(Object.entries(s.club.docs ?? {}).filter(([k]) => k !== type)) } }));
  useDemo.getState().addAudit({ actor: actor().name, action: "Hapus dokumen klub", target: type });
}

export const updateClub = (change: Partial<Omit<Club, "id" | "plan" | "bankAccount" | "locations" | "season" | "docs">>) => useDemo.setState((s) => ({ club: { ...s.club, ...change } }));

export const addLocation = (l: { name: string; address: string; courts: number }) =>
  useDemo.setState((s) => ({ club: { ...s.club, locations: [...s.club.locations, { ...l, id: `loc_${crypto.randomUUID().slice(0, 8)}`, facilities: Array.from({ length: l.courts }, (_, i) => ({ id: `f_${crypto.randomUUID().slice(0, 8)}`, name: `Lapangan ${i + 1}`, kind: "court" as const, status: "ready" as const })) }] } }));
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
  const u: Staff = { id, name: input.name, initials: inisial(input.name), role: input.role, phone: input.phone, status: "invited" };
  useDemo.setState((s) => ({
    staff: [...s.staff, u],
    teams: input.teamId ? s.teams.map((t) => (t.id === input.teamId ? { ...t, coachId: id } : t)) : s.teams,
  }));
  sendInvite(u);
  record(`Undang ${input.role === "coach" ? "pelatih" : "admin"}`, input.name, id);
}
export function resendInvite(id: string) {
  updateStaff(id, { status: "invited" });
  const u = useDemo.getState().staff.find((x) => x.id === id);
  if (u) sendInvite(u);
}
export function updateStaff(id: string, change: Partial<Pick<Staff, "role" | "status">>) {
  const before = useDemo.getState().staff.find((u) => u.id === id);
  useDemo.setState((s) => ({ staff: s.staff.map((u) => (u.id === id ? { ...u, ...change } : u)) }));
  if (!before) return;
  if (change.role) record("Ubah peran", `${before.name} jadi ${change.role === "coach" ? "pelatih" : "admin"}`, id);
  if (change.status === "inactive") record("Nonaktifkan staf", before.name, id);
  if (change.status === "active" && before.status === "inactive") record("Aktifkan staf", before.name, id);
}

/** Catat ke audit log; owner dikabari bila yang melakukannya admin. */
function record(action: string, target: string, staffId?: string) {
  const s = useDemo.getState();
  const who = actor().name;
  s.addAudit({ actor: who, action, target });
  if (s.role === "admin") s.notify("owner", `${who}: ${action.toLowerCase()} ${target}`, staffId ? `/owner/staf/profil/?id=${staffId}` : "/owner/staf");
}

/** Ganti pelatih kepala: { idTim: idPelatih }. */
export function assignCoaches(change: Record<string, string>) {
  const { teams, staff, demoUsers, notify } = useDemo.getState();
  useDemo.setState((s) => ({ teams: s.teams.map((t) => (change[t.id] ? { ...t, coachId: change[t.id] } : t)) }));
  const moved = teams.filter((t) => change[t.id]);
  record("Ganti pelatih tim", moved.map((t) => `${t.name} ke ${staff.find((u) => u.id === change[t.id])?.name}`).join(", "));
  for (const t of moved) {
    if (change[t.id] === demoUsers.coach) notify("coach", `Anda sekarang melatih ${t.name}`, "/pelatih/tim");
    else if (t.coachId === demoUsers.coach) notify("coach", `${t.name} sekarang dilatih ${staff.find((u) => u.id === change[t.id])?.name}`, "/pelatih/tim");
  }
}

export function saveStaffProfile(id: string, change: Pick<Staff, "name" | "phone" | "profile"> & { photo?: string }) {
  useDemo.setState((s) => ({ staff: s.staff.map((u) => (u.id === id ? { ...u, ...change, initials: inisial(change.name) } : u)) }));
  const s = useDemo.getState();
  record("Ubah profil staf", change.name, id);
  if (s.role !== "coach") return;
  s.notify("owner", `${change.name} memperbarui profilnya`, `/owner/staf/profil/?id=${id}`);
  s.notify("admin", `${change.name} memperbarui profilnya`, `/admin/pelatih/profil/?id=${id}`);
}

export function changePlan(name: string) {
  const plan = PLANS.find((p) => p.name === name);
  if (!plan || plan.price === null) return;
  const { price, maxAthletes, maxCoaches } = plan;
  useDemo.setState((s) => ({ club: { ...s.club, plan: { ...s.club.plan, name, price, maxAthletes, maxCoaches } } }));
}

export function applyKuRule(rule: KuRule) {
  const s = useDemo.getState();
  s.setKuRule(rule);
  s.addAudit({ actor: actor().name, action: "Ganti aturan KU", target: rule === "MAX_N" ? "Maksimal N tahun" : "Di bawah N tahun" });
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
export function registerClub(f: { name: string; city: string; logo?: string; locations: { name: string; address: string; courts: number }[]; bank: { bank: string; number: string; holder: string } | null }) {
  updateClub({ name: f.name, city: f.city, ...(f.logo && { logo: f.logo }) });
  const known = new Set(useDemo.getState().club.locations.map((l) => l.name));
  f.locations.filter((l) => !known.has(l.name)).forEach(addLocation);
  const { bank } = f;
  if (bank) useDemo.setState((s) => ({ club: { ...s.club, bankAccount: { bank: bank.bank, number: bank.number, last4: bank.number.slice(-4), holder: bank.holder, status: "verified" } } }));
}
