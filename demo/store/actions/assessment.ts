import { monthlyRecap, previousScores } from "@/lib/rapor";
import { periode, sapaan } from "@/lib/format";
import { useDemo } from "../index";
import type { Assessment, SessionScore } from "../types";
import { buildView } from "../view";

const view = () => buildView(useDemo.getState());

export type Entries = Record<string, { scores: Record<string, number>; note?: string }>;

/** Penilaian setelah sesi. Saat offline ikut antrean yang sama dengan absensi. */
export function saveSessionScores(sessionId: string, entries: Entries) {
  const v = view();
  const x = v.sessions.find((y) => y.id === sessionId);
  if (!x?.teamId) return false;
  const teamId = x.teamId;
  const rows: SessionScore[] = Object.entries(entries).map(([playerId, e]) => ({ sessionId, teamId, date: x.date, playerId, coachId: v.demoUsers.coach, scores: e.scores, note: e.note?.trim() || undefined }));
  useDemo.setState((s) => ({
    sessionScores: [...rows, ...s.sessionScores.filter((r) => r.sessionId !== sessionId)],
    pendingScores: s.offlineMode ? [...s.pendingScores.filter((id) => id !== sessionId), sessionId] : s.pendingScores,
  }));
  return v.offlineMode;
}

/** Membagikan rekap bulanan sebagai rapor. Mengembalikan jumlah rapor yang terkirim. */
export function shareReports(period: string, notes: { playerId: string; note: string }[]) {
  const v = view();
  const made = notes.flatMap(({ playerId, note }): Assessment[] => {
    const recap = monthlyRecap(v, playerId, period);
    return recap ? [{ playerId, period, coachId: v.demoUsers.coach, shared: true, scores: recap.scores, prev: previousScores(v, playerId, period)?.scores ?? {}, note, sessions: recap.sessions }] : [];
  });
  const ids = new Set(made.map((a) => a.playerId));
  useDemo.setState((s) => ({ assessments: [...made, ...s.assessments.filter((a) => !(a.period === period && ids.has(a.playerId)))] }));
  const kids = new Set(v.kids.map((k) => k.id));
  // Contoh pesan cukup untuk 5 orang tua agar kotak WhatsApp tetap terbaca.
  for (const id of [...ids].sort((a, b) => Number(kids.has(b)) - Number(kids.has(a))).slice(0, 5)) {
    const p = v.player(id);
    const g = p && v.guardian(p);
    if (p && g?.waOptIn) v.pushWa({ to: g.phone, toName: g.name, kind: "info", text: `Halo ${sapaan(g.name)}, rapor ${periode(period)} ${p.name} sudah terbit. Lihat di aplikasi: app.sportgather.example/rapor` });
  }
  for (const id of ids) if (kids.has(id)) v.notify("parent", `Rapor ${periode(period)} ${v.player(id)?.name} tersedia`, "/ortu/rapor");
  return made.length;
}
