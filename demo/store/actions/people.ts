import { kuLabel } from "@/lib/ku";
import { inisial, rupiah, samarkanWa, sapaan, tambahHari, tanggal } from "@/lib/format";
import { documentsAfter } from "@/lib/docs";
import { actor, actorLabel, useDemo } from "../index";
import type { Player, Registration, Team } from "../types";
import { buildView } from "../view";
import { addApproval } from "./club";

const view = () => buildView(useDemo.getState());

const freeNumber = (used: number[]) => Array.from({ length: 99 }, (_, i) => i + 1).find((n) => !used.includes(n)) ?? 0;

export interface NewPlayer {
  name: string;
  dob: string;
  sex: "M" | "F";
  school: string;
  medical: string | null;
  teamId: string | null;
  guardianName: string;
  phone: string;
  guardianId?: string;
  documents: Player["documents"];
}

/** Membuat pemain, orang tua (bila baru), dan RSVP kosong untuk sesi timnya. */
export function addPlayer(input: NewPlayer) {
  const v = view();
  const id = v.nextId("p");
  let guardianId = input.guardianId;
  if (!guardianId) {
    guardianId = `g-${id}`;
    const g = { id: guardianId, name: input.guardianName, phone: input.phone, waOptIn: true, photoConsent: false };
    useDemo.setState((s) => ({ guardians: [...s.guardians, g] }));
  }
  const player: Player = {
    id,
    name: input.name,
    initials: inisial(input.name),
    sex: input.sex,
    dob: input.dob,
    teamId: input.teamId,
    position: "Belum ditentukan",
    number: freeNumber(input.teamId ? v.members(input.teamId).map((p) => p.number) : []),
    guardianIds: [guardianId],
    documents: input.documents,
    school: input.school,
    medical: input.medical,
    attendance30d: null,
    joinedAt: v.today,
    status: "active",
  };
  useDemo.setState((s) => ({ players: [player, ...s.players], rsvp: [...s.rsvp, ...openRsvp(input.teamId, id)] }));
  return player;
}

function openRsvp(teamId: string | null, playerId: string) {
  const v = view();
  return v.sessions
    .filter((x) => teamId && x.teamId === teamId && x.date >= v.today && x.status === "scheduled")
    .map((x) => ({ sessionId: x.id, playerId, status: "pending" as const, reason: null }));
}

export function approveRegistration(id: string, teamId: string | null) {
  const v = view();
  const r = v.registrations.find((x) => x.id === id);
  if (!r) return undefined;
  const bad = (type: string) => r.docs.some((d) => d.type.startsWith(type) && d.tone !== "success");
  const player = addPlayer({
    name: r.child,
    dob: r.dob,
    sex: r.sex ?? "M",
    school: r.school ?? "Belum diisi",
    medical: r.medical === "Tidak ada" ? null : r.medical,
    teamId,
    guardianName: r.guardian,
    phone: r.phone,
    guardianId: r.guardianId,
    documents: bad("Akta") && bad("Kartu") ? "missing_docs" : bad("Akta") ? "missing_birth_cert" : bad("Kartu") ? "missing_family_card" : bad("Pas") ? "missing_photo" : "complete",
  });
  const fee = v.pkg("fee_reg_once");
  const due = tambahHari(v.today, 7);
  const invId = v.nextId("inv");
  useDemo.setState((s) => ({
    registrations: s.registrations.map((x) => (x.id === id ? { ...x, status: "approved" } : x)),
    invoices: fee
      ? [...s.invoices, { id: invId, playerId: player.id, period: v.period, packageId: fee.id, amount: fee.amount, due, status: "pending", note: "Pendaftaran" }]
      : s.invoices,
  }));
  const team = v.team(teamId);
  const s = useDemo.getState();
  s.pushWa({
    to: r.phone,
    toName: r.guardian,
    kind: "info",
    text: `Selamat, ${sapaan(r.guardian)}! ${r.child} diterima di ${v.club.name}${team ? `, tim ${team.name}` : ""} (${kuLabel(v.ku(player))}).${fee ? `\n\nTagihan pendaftaran ${rupiah(fee.amount)} (${fee.desc.toLowerCase()}), jatuh tempo ${tanggal(due)}: app.sportgather.example/bayar/${invId}` : ""}`,
  });
  s.addAudit({ actor: actor().name, action: "Setujui pendaftar", target: r.child });
  if (s.role !== "owner") s.notify("owner", `Pemain baru: ${r.child}${team ? ` di ${team.name}` : ""}`, "/admin/pemain");
  if (r.guardianId) s.notify("parent", `Pendaftaran ${r.child} disetujui`, "/ortu");
  return player;
}

export function requestRevision(id: string, docs: string[], note: string) {
  const r = useDemo.getState().registrations.find((x) => x.id === id);
  if (!r) return;
  useDemo.setState((s) => ({ registrations: s.registrations.map((x) => (x.id === id ? { ...x, status: "revision", note } : x)) }));
  useDemo.getState().pushWa({
    to: r.phone,
    toName: r.guardian,
    kind: "info",
    text: `Halo ${sapaan(r.guardian)}, mohon unggah ulang ${docs.join(", ").toLowerCase()} untuk pendaftaran ${r.child}. Catatan admin: ${note}\n\napp.sportgather.example/daftar/${r.id}`,
  });
}
export function rejectRegistration(id: string, reason: string) {
  const r = useDemo.getState().registrations.find((x) => x.id === id);
  if (!r) return;
  useDemo.setState((s) => ({ registrations: s.registrations.map((x) => (x.id === id ? { ...x, status: "rejected", note: reason } : x)) }));
  useDemo.getState().pushWa({ to: r.phone, toName: r.guardian, kind: "info", text: `Halo ${sapaan(r.guardian)}, pendaftaran ${r.child} belum dapat kami terima. Alasan: ${reason}` });
}

export function submitRegistration(input: Pick<Registration, "child" | "dob" | "sex" | "school" | "medical">) {
  const v = view();
  const g = v.guardians.find((x) => x.id === v.demoUsers.parent.guardianId);
  if (!g) return;
  const r: Registration = {
    ...input,
    id: `r-${crypto.randomUUID().slice(0, 8)}`,
    guardian: g.name,
    phone: g.phone,
    guardianId: g.id,
    via: "link",
    submittedAgo: "baru saja",
    status: "pending",
    docs: ["Akta kelahiran", "Kartu keluarga", "Pas foto"].map((type) => ({ type, check: type === "Akta kelahiran" ? "Tgl lahir cocok" : type === "Pas foto" ? "Jelas" : "Terbaca", tone: "success" })),
  };
  useDemo.setState((s) => ({ registrations: [r, ...s.registrations] }));
  v.pushWa({ to: g.phone, toName: g.name, kind: "info", text: `Pendaftaran diterima. Terima kasih, ${sapaan(g.name)}. Data ${input.child} sedang diverifikasi admin ${v.club.name}, biasanya dalam 1 hari kerja.` });
  v.notify("admin", `Pendaftar baru: ${input.child}`, "/admin/verifikasi");
}

export const updatePlayer = (id: string, change: Partial<Player>) =>
  useDemo.setState((s) => ({ players: s.players.map((p) => (p.id === id ? { ...p, ...change } : p)) }));

export function movePlayers(ids: string[], teamId: string) {
  const set = new Set(ids);
  useDemo.setState((s) => {
    const upcoming = new Set(s.sessions.filter((x) => x.date >= s._meta.today && x.status === "scheduled").map((x) => x.id));
    return {
      players: s.players.map((p) => (set.has(p.id) ? { ...p, teamId, playDownTeamId: undefined } : p)),
      rsvp: [...s.rsvp.filter((r) => !(set.has(r.playerId) && upcoming.has(r.sessionId))), ...ids.flatMap((id) => openRsvp(teamId, id))],
    };
  });
}

/** KU sama atau lebih muda langsung masuk; KU lebih tua (play-down) menunggu owner, kecuali owner sendiri yang menambahkan. */
export function addToTeam(player: Player, team: Team): "added" | "requested" | "approved" {
  const v = view();
  const ku = v.ku(player);
  if (ku === "lulus" || ku > team.ku) {
    const direct = addApproval({
      type: "play_down",
      title: `Play-down KU: ${player.name}`,
      by: actorLabel(),
      playerId: player.id,
      toTeamId: team.id,
      detail: `Dari ${v.team(player.teamId)?.name ?? kuLabel(ku)} ke ${team.name} untuk sesi latihan saja.`,
      reason: "Diajukan dari halaman tim.",
    });
    return direct ? "approved" : "requested";
  }
  movePlayers([player.id], team.id);
  return "added";
}

export function createTeam(input: Omit<Team, "id" | "slots" | "fee"> & { slot: string }) {
  const { slot, ...rest } = input;
  const id = useDemo.getState().nextId("t");
  const fee = input.level === "Elite" ? "fee_elite" : input.ku <= 10 ? "fee_reg" : "fee_dev";
  useDemo.setState((s) => ({ teams: [...s.teams, { ...rest, id, fee, slots: slot ? [slot] : [] }] }));
  return id;
}

export function messageParents(playerIds: string[], text: string) {
  const v = view();
  const seen = new Set<string>();
  for (const id of playerIds) {
    const p = v.player(id);
    const g = p && v.guardian(p);
    if (!g || seen.has(g.id)) continue;
    seen.add(g.id);
    v.pushWa({ to: g.phone, toName: g.name, kind: "info", text });
  }
  return seen.size;
}

export function importPlayers(rows: { name: string; dob: string }[], invite: boolean) {
  const created = rows.map((r) =>
    addPlayer({ ...r, sex: "M", school: "Belum diisi", medical: null, teamId: null, guardianName: `Orang tua ${r.name.split(" ")[0]}`, phone: "0812-0000-0000", documents: "missing_docs" }),
  );
  if (invite) {
    const v = view();
    for (const p of created) {
      const g = v.guardian(p);
      if (g) v.pushWa({ to: g.phone, toName: g.name, kind: "invite", text: `Halo, ${p.name} sudah terdaftar di ${v.club.name}. Masuk dengan nomor WhatsApp ini: app.sportgather.example/masuk` });
    }
  }
  return created.map((p) => p.id);
}
export const undoImport = (ids: string[]) => {
  const set = new Set(ids);
  useDemo.setState((s) => ({ players: s.players.filter((p) => !set.has(p.id)), guardians: s.guardians.filter((g) => !set.has(g.id.slice(2))) }));
};

export function applyPromotion(moves: { playerId: string; teamId: string | null }[], tellParents: boolean) {
  const target = new Map(moves.map((m) => [m.playerId, m.teamId]));
  useDemo.setState((s) => ({ players: s.players.map((p) => (target.has(p.id) ? { ...p, teamId: target.get(p.id) ?? null, playDownTeamId: undefined } : p)) }));
  const v = view();
  v.addAudit({ actor: actor().name, action: "Kenaikan KU massal", target: `${moves.length} pemain` });
  if (!tellParents) return;
  for (const m of moves) {
    const p = v.player(m.playerId);
    const g = p && v.guardian(p);
    if (p && g) v.pushWa({ to: g.phone, toName: g.name, kind: "info", text: m.teamId ? `Halo ${sapaan(g.name)}, musim depan ${p.name} naik ke tim ${v.team(m.teamId)?.name}. Jadwal latihan baru menyusul.` : `Halo ${sapaan(g.name)}, ${p.name} menyelesaikan program tim musim ini. Admin akan menghubungi Anda soal langkah berikutnya.` });
  }
}

export const updateConsent = (change: { photoConsent?: boolean; waOptIn?: boolean }) =>
  useDemo.setState((s) => ({ guardians: s.guardians.map((g) => (g.id === s.demoUsers.parent.guardianId ? { ...g, ...change } : g)) }));

export const updateParent = (change: { name: string; photo?: string; email?: string; address?: string }) =>
  useDemo.setState((s) => ({
    guardians: s.guardians.map((g) => (g.id === s.demoUsers.parent.guardianId ? { ...g, ...change } : g)),
    demoUsers: { ...s.demoUsers, parent: { ...s.demoUsers.parent, name: change.name } },
  }));

/** Nama, tanggal lahir, dan tim tetap dikelola admin karena menentukan KU. */
export function updateChild(player: Player, change: Pick<Player, "photo" | "school" | "medical">) {
  updatePlayer(player.id, change);
  const v = view();
  v.addAudit({ actor: v.demoUsers.parent.name, action: "Ubah profil anak", target: player.name });
  if (change.medical === player.medical) return;
  const text = `Riwayat medis ${player.name} diubah: ${change.medical ?? "tidak ada"}`;
  v.notify("admin", text, `/admin/pemain/${player.id}`);
  if (v.coachTeams.some((t) => t.id === player.teamId)) v.notify("coach", text, "/pelatih/tim");
}

const setUpload = (p: Player, doc: string, entry?: NonNullable<Player["docUploads"]>[string]) => {
  const rest = Object.fromEntries(Object.entries(p.docUploads ?? {}).filter(([d]) => d !== doc));
  return { docUploads: entry ? { ...rest, [doc]: entry } : rest };
};

export function uploadDocument(playerId: string, doc: string, file: string) {
  const v = view();
  const p = v.player(playerId);
  if (!p) return;
  updatePlayer(p.id, setUpload(p, doc, { file, at: v.today, status: "review" }));
  v.addAudit({ actor: v.demoUsers.parent.name, action: "Unggah dokumen", target: `${doc} · ${p.name}` });
  v.notify("admin", `${doc} ${p.name} perlu diperiksa`, `/admin/pemain/${p.id}`);
}

/** Tanpa `reason`: diverifikasi. Dengan `reason`: ditolak dan orang tua diminta mengunggah ulang. */
export function reviewDocument(playerId: string, doc: string, actor: string, reason?: string) {
  const v = view();
  const p = v.player(playerId);
  const sent = p?.docUploads?.[doc];
  if (!p || !sent) return;
  updatePlayer(p.id, reason ? setUpload(p, doc, { ...sent, status: "rejected", reason }) : { ...setUpload(p, doc), documents: documentsAfter(p, doc) });
  v.addAudit({ actor, action: reason ? "Tolak dokumen" : "Verifikasi dokumen", target: `${doc} · ${p.name}` });
  if (v.kids.some((k) => k.id === p.id)) v.notify("parent", `${doc} ${p.name} ${reason ? "ditolak, mohon unggah ulang" : "sudah diverifikasi"}`, `/ortu/anak/detail/?id=${p.id}&tab=dokumen`);
  const g = v.guardian(p);
  if (g && reason) v.pushWa({ to: g.phone, toName: g.name, kind: "info", text: `Halo ${sapaan(g.name)}, ${doc.toLowerCase()} ${p.name} belum bisa kami terima. Alasan: ${reason}\n\nMohon unggah ulang di menu Anak → Dokumen.` });
}

export function messageAdmin(text: string) {
  const v = view();
  v.notify("admin", `Pesan dari ${v.demoUsers.parent.name}: ${text}`, "/admin/pemain");
}

export function requestDataExport() {
  const v = view();
  const g = v.guardians.find((x) => x.id === v.demoUsers.parent.guardianId);
  if (g) v.pushWa({ to: g.phone, toName: g.name, kind: "info", text: `Permintaan data anak diterima. File dikirim ke nomor ${samarkanWa(g.phone)} dalam 24 jam.` });
  v.addAudit({ actor: g?.name ?? "Orang tua", action: "Minta unduh data anak", target: v.kids.map((k) => k.name).join(", ") });
}
export function requestDeletion(player: Player, reason: string) {
  const g = view().guardian(player);
  addApproval({
    type: "data_deletion",
    title: `Hapus data: ${player.name}`,
    by: `${g?.name} (Orang tua)`,
    playerId: player.id,
    detail: "Menghapus profil, dokumen, foto, dan riwayat penilaian. Catatan pembayaran disimpan sesuai kewajiban pembukuan.",
    reason,
  });
}
