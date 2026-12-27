import type { Assessment, Player, SessionScore } from "@/store/types";
import type { View } from "@/store/view";

/** "3,8" atau "4" */
export const nilai = (n: number) => n.toLocaleString("id-ID", { maximumFractionDigits: 1 });
const satuDesimal = (n: number) => n.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const mean = (xs: number[]) => xs.reduce((n, x) => n + x, 0) / Math.max(1, xs.length);
const round = (n: number) => Math.round(n * 10) / 10;

type Scored = Pick<Assessment, "scores">;
export const averageValue = (a: Scored) => mean(Object.values(a.scores));
/** Rata-rata seluruh aspek, satu desimal: "3,8" */
export const averageScore = (a: Scored) => satuDesimal(averageValue(a));

/** "Naik 0,2 poin" dibanding bulan lain, hanya dari aspek yang dinilai di kedua bulan. */
export function trend(now: Record<string, number>, before: Record<string, number>) {
  const both = Object.keys(now).filter((s) => before[s]);
  if (!both.length) return null;
  const d = round(mean(both.map((s) => now[s])) - mean(both.map((s) => before[s])));
  return d ? `${d > 0 ? "Naik" : "Turun"} ${satuDesimal(Math.abs(d))} poin` : "Sama";
}

/** Rata-rata tiap aspek dari baris penilaian per sesi. Aspek yang tidak dinilai tidak ikut dihitung. */
export function averageScores(aspects: string[], rows: Scored[]) {
  const scores: Record<string, number> = {};
  for (const s of aspects) {
    const xs = rows.flatMap((r) => (r.scores[s] ? [r.scores[s]] : []));
    if (xs.length) scores[s] = round(mean(xs));
  }
  return scores;
}

export interface Recap { scores: Record<string, number>; sessions: number; rows: SessionScore[] }

/** Rekap bulanan satu pemain, dihitung dari penilaian setiap sesi. */
export function monthlyRecap(v: Pick<View, "sessionScores" | "skillAspects">, playerId: string, period: string): Recap | undefined {
  const rows = v.sessionScores.filter((r) => r.playerId === playerId && r.date.startsWith(period)).toSorted((a, b) => b.date.localeCompare(a.date));
  return rows.length ? { scores: averageScores(v.skillAspects, rows), sessions: rows.length, rows } : undefined;
}

export const reportOf = (v: Pick<View, "assessments">, playerId: string, period: string) => v.assessments.find((a) => a.playerId === playerId && a.period === period && a.shared);

/** Nilai bulan terakhir sebelum `period`, dari rapor atau rekap yang belum dibagikan. */
export function previousScores(v: View, playerId: string, period: string): { period: string; scores: Record<string, number> } | undefined {
  const months = [...v.assessments.filter((a) => a.playerId === playerId).map((a) => a.period), ...v.sessionScores.filter((r) => r.playerId === playerId).map((r) => r.date.slice(0, 7))];
  const last = months.filter((m) => m < period).sort().at(-1);
  const scores = last && (reportOf(v, playerId, last) ?? monthlyRecap(v, playerId, last))?.scores;
  return last && scores ? { period: last, scores } : undefined;
}

/** Ada nilai yang belum sampai ke orang tua: belum pernah dibagikan, atau berubah sesudahnya. */
export function needsSharing(v: View, playerId: string, period: string) {
  const recap = monthlyRecap(v, playerId, period);
  const report = reportOf(v, playerId, period);
  return !!recap && (!report || v.skillAspects.some((s) => report.scores[s] !== recap.scores[s]));
}

/** Pemain yang hadir di satu sesi; hanya mereka yang dinilai. */
export const presentPlayers = (v: View, sessionId: string) =>
  v.attendance.filter((a) => a.sessionId === sessionId && a.status === "H").map((a) => v.player(a.playerId)).filter((p): p is Player => !!p);

const mine = (v: View) => new Set(v.coachTeams.map((t) => t.id));

/** Sesi pelatih yang sudah diabsen dan masih punya pemain hadir tanpa nilai. */
export function sessionsToScore(v: View) {
  const teams = mine(v);
  return v.sessions.filter((x) => x.teamId && teams.has(x.teamId) && x.status !== "cancelled" && presentPlayers(v, x.id).some((p) => !v.sessionScores.some((r) => r.sessionId === x.id && r.playerId === p.id)));
}

export interface ScoredSession { id: string; teamId: string; date: string; rows: SessionScore[] }
/** Sesi yang sudah dinilai, terbaru di atas. */
export function scoredSessions(v: View): ScoredSession[] {
  const teams = mine(v);
  const m = new Map<string, ScoredSession>();
  for (const r of v.sessionScores) {
    if (!teams.has(r.teamId)) continue;
    const s = m.get(r.sessionId) ?? { id: r.sessionId, teamId: r.teamId, date: r.date, rows: [] };
    s.rows.push(r);
    m.set(r.sessionId, s);
  }
  return [...m.values()].sort((a, b) => b.date.localeCompare(a.date));
}
