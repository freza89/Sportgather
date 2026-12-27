import { sapaan, tambahHari, tanggalPendek } from "@/lib/format";
import { useDemo } from "../index";
import type { Attendance, Rsvp, Session } from "../types";
import { buildView, sessionTitle } from "../view";

const view = () => buildView(useDemo.getState());

export function rsvp(sessionId: string, playerId: string, status: Rsvp["status"], reason: string | null = null) {
  useDemo.setState((s) => ({
    rsvp: [...s.rsvp.filter((r) => !(r.sessionId === sessionId && r.playerId === playerId)), { sessionId, playerId, status, reason }],
  }));
  if (status === "yes") return;
  const v = view();
  const x = v.sessions.find((y) => y.id === sessionId);
  if (x) v.notify("coach", `${v.player(playerId)?.name} ${status === "sick" ? "sakit" : "izin"} untuk ${sessionTitle(v, x)}, ${tanggalPendek(x.date)}`, "/pelatih");
}

export type Marks = Record<string, Attendance["status"]>;

/** Saat offline absensi masuk antrean; efeknya ke data klub baru berlaku setelah sinkron. */
export function saveAttendance(sessionId: string, marks: Marks) {
  const offline = useDemo.getState().offlineMode;
  useDemo.setState((s) => ({
    attendance: [
      ...s.attendance.filter((a) => a.sessionId !== sessionId),
      ...Object.entries(marks).map(([playerId, status]) => ({ sessionId, playerId, status, syncedAt: null })),
    ],
    pendingSync: [...s.pendingSync.filter((id) => id !== sessionId), sessionId],
    // Pemain yang ternyata tidak hadir tidak boleh punya nilai di sesi itu.
    sessionScores: s.sessionScores.filter((r) => r.sessionId !== sessionId || marks[r.playerId] === "H"),
  }));
  if (!offline) syncPending();
  return offline;
}

export function syncPending() {
  const { pendingSync, attendance, sessions, _meta } = useDemo.getState();
  if (!pendingSync.length) return 0;
  // Menyimpan ulang sesi yang sudah selesai tidak menghitung kehadiran dua kali.
  const fresh = new Set(pendingSync.filter((id) => sessions.find((x) => x.id === id)?.status !== "done"));
  const present = new Map(attendance.filter((a) => fresh.has(a.sessionId)).map((a) => [a.playerId, a.status === "H" ? 1 : 0]));
  useDemo.setState((s) => ({
    pendingSync: [],
    attendance: s.attendance.map((a) => (a.syncedAt ? a : { ...a, syncedAt: _meta.today })),
    sessions: s.sessions.map((x) => (pendingSync.includes(x.id) ? { ...x, status: "done" } : x)),
    players: s.players.map((p) => {
      const hit = present.get(p.id);
      return hit === undefined ? p : { ...p, attendance30d: p.attendance30d === null ? hit : (p.attendance30d * 8 + hit) / 9 };
    }),
  }));
  const v = view();
  for (const id of pendingSync) {
    const x = v.sessions.find((y) => y.id === id);
    if (x) v.notify("owner", `Absensi ${v.team(x.teamId)?.name} tersimpan`, "/owner");
  }
  return pendingSync.length;
}

/** `short` masuk ke notifikasi aplikasi orang tua demo, `text` ke WhatsApp. */
function tellTeam(teamId: string | null, short: string, text: (guardian: string) => string) {
  const v = view();
  if (v.kids.some((k) => !teamId || v.members(teamId).includes(k))) v.notify("parent", short, "/ortu/jadwal");
  const seen = new Set<string>();
  // Contoh pesan cukup untuk keluarga demo + 4 orang tua lain agar kotak WhatsApp tetap terbaca.
  const members = (teamId ? v.members(teamId) : v.active).toSorted((a, b) => Number(v.kids.includes(b)) - Number(v.kids.includes(a)));
  for (const p of members) {
    const g = v.guardian(p);
    if (!g || !g.waOptIn || seen.has(g.id)) continue;
    seen.add(g.id);
    if (seen.size <= 5) v.pushWa({ to: g.phone, toName: g.name, kind: "announcement", text: text(sapaan(g.name)) });
  }
  return seen.size;
}

export interface NewSession {
  teamId: string;
  type: "training" | "match";
  title?: string;
  locationId: string;
  date: string;
  start: string;
  end: string;
  weeks: number;
}

/** Bentrok bila pelatih sama atau lapangan di lokasi itu sudah penuh pada jam yang beririsan. */
export function findConflict(input: Pick<NewSession, "teamId" | "locationId" | "date" | "start" | "end">, ignoreId?: string) {
  const v = view();
  const overlap = v.sessions.filter((x) => x.id !== ignoreId && x.date === input.date && x.start && x.end && x.status !== "cancelled" && x.start < input.end && input.start < x.end);
  const coachId = v.team(input.teamId)?.coachId;
  const coach = overlap.find((x) => v.team(x.teamId)?.coachId === coachId);
  if (coach) return `${v.staffer(coachId ?? "")?.name} sudah mengajar ${v.team(coach.teamId)?.name} pukul ${coach.start}–${coach.end}`;
  const loc = v.location(input.locationId);
  const used = overlap.filter((x) => x.locationId === input.locationId);
  // Hitung sesi yang benar-benar bersamaan: puncaknya selalu di jam mulai salah satu sesi.
  const peak = Math.max(0, ...[input.start, ...used.map((x) => x.start ?? "")].filter((t) => t >= input.start).map((t) => used.filter((x) => (x.start ?? "") <= t && t < (x.end ?? "")).length));
  if (loc && peak >= loc.courts) return `Lapangan ${loc.name} penuh pukul ${input.start}–${input.end} (${used.map((x) => v.team(x.teamId)?.name).join(", ")})`;
  const off = v.sessions.find((x) => x.type === "holiday" && x.date === input.date);
  return off ? `Tanggal ini ditandai libur: ${off.title}` : undefined;
}

export function createSession(input: NewSession) {
  const { weeks, ...rest } = input;
  const s = useDemo.getState();
  const made: Session[] = Array.from({ length: weeks }, (_, i) => ({ ...rest, id: s.nextId("s"), date: tambahHari(input.date, i * 7), status: "scheduled" }));
  const members = view().members(input.teamId);
  useDemo.setState((st) => ({
    sessions: [...st.sessions, ...made],
    rsvp: [...st.rsvp, ...made.flatMap((x) => members.map((p) => ({ sessionId: x.id, playerId: p.id, status: "pending" as const, reason: null })))],
  }));
  const v = view();
  const told = tellTeam(input.teamId, `Jadwal baru: ${sessionTitle(v, made[0])}, ${tanggalPendek(input.date)} pukul ${input.start}`, (g) => `Halo ${g}, jadwal baru: ${sessionTitle(v, made[0])}, ${tanggalPendek(input.date)} pukul ${input.start} di ${v.location(input.locationId)?.name}.${weeks > 1 ? ` Berulang ${weeks} minggu.` : ""} Mohon isi RSVP di aplikasi.`);
  v.notify("coach", `Jadwal baru: ${sessionTitle(v, made[0])}, ${tanggalPendek(input.date)}`, "/pelatih");
  return told;
}

const sameSeries = (a: Session, b: Session) =>
  b.teamId === a.teamId && b.type === a.type && b.start === a.start && b.date >= a.date && new Date(b.date).getUTCDay() === new Date(a.date).getUTCDay();

export function updateSession(id: string, change: Pick<Session, "start" | "end" | "locationId">, all: boolean) {
  const x = useDemo.getState().sessions.find((y) => y.id === id);
  if (!x) return;
  useDemo.setState((s) => ({ sessions: s.sessions.map((y) => (y.id === id || (all && sameSeries(x, y)) ? { ...y, ...change } : y)) }));
  const v = view();
  tellTeam(x.teamId, `Jadwal berubah: ${sessionTitle(v, x)}, ${tanggalPendek(x.date)} menjadi pukul ${change.start}`, (g) => `Halo ${g}, ${sessionTitle(v, x)} ${tanggalPendek(x.date)} berubah menjadi pukul ${change.start} di ${v.location(change.locationId)?.name}.`);
}
export function cancelSession(id: string, all: boolean) {
  const x = useDemo.getState().sessions.find((y) => y.id === id);
  if (!x) return;
  useDemo.setState((s) => ({ sessions: s.sessions.map((y) => (y.id === id || (all && sameSeries(x, y)) ? { ...y, status: "cancelled" } : y)) }));
  const v = view();
  tellTeam(x.teamId, `Dibatalkan: ${sessionTitle(v, x)}, ${tanggalPendek(x.date)}`, (g) => `Halo ${g}, ${sessionTitle(v, x)} ${tanggalPendek(x.date)} pukul ${x.start} dibatalkan.`);
  v.notify("coach", `Dibatalkan: ${sessionTitle(v, x)}, ${tanggalPendek(x.date)}`, "/pelatih");
}
export function markHoliday(date: string, title: string) {
  const id = useDemo.getState().nextId("s");
  useDemo.setState((s) => ({
    sessions: [
      ...s.sessions.map((x) => (x.date === date && x.status === "scheduled" ? { ...x, status: "cancelled" as const } : x)),
      { id, date, start: null, end: null, teamId: null, type: "holiday", title, status: "holiday" },
    ],
  }));
  return tellTeam(null, `Latihan ${tanggalPendek(date)} diliburkan: ${title}`, (g) => `Halo ${g}, latihan ${tanggalPendek(date)} diliburkan: ${title}.`);
}
