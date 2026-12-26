import type { Ku, KuRule, Player, Team } from "@/store/types";

/** Usia penuh (tahun, bulan) pada tanggal acuan. Tanggal berformat YYYY-MM-DD. */
export function ageAt(dob: string, ref: string) {
  const [by, bm, bd] = dob.split("-").map(Number);
  const [ry, rm, rd] = ref.split("-").map(Number);
  const months = (ry - by) * 12 + (rm - bm) - (rd < bd ? 1 : 0);
  return { years: Math.floor(months / 12), months: months % 12 };
}

/**
 * MAX_N: genap terkecil N dengan usia <= N. UNDER_N: genap terkecil N dengan usia < N.
 * Di bawah 8 menjadi KU8, di atas 16 menjadi "lulus". Aturan ini [BELUM FINAL].
 */
export function kuFor(dob: string, ref: string, rule: KuRule): Ku {
  const { years } = ageAt(dob, ref);
  const min = rule === "MAX_N" ? years : years + 1;
  const n = Math.max(8, min + (min % 2));
  return n > 16 ? "lulus" : (n as Ku);
}

export const kuLabel = (ku: Ku) => (ku === "lulus" ? "Lulus akademi" : `KU${ku}`);

export function playStatus(ku: Ku, team: Team | undefined): "ok" | "play_up" | "play_down" {
  if (!team) return "ok";
  const own = ku === "lulus" ? 18 : ku;
  return team.ku > own ? "play_up" : team.ku < own ? "play_down" : "ok";
}

/** Pemain aktif yang KU-nya berubah bila aturan atau tanggal acuan diganti. */
export function kuChanges(
  players: Player[],
  from: { ref: string; rule: KuRule },
  to: { ref: string; rule: KuRule },
) {
  return players
    .filter((p) => p.status === "active")
    .map((player) => ({
      player,
      before: kuFor(player.dob, from.ref, from.rule),
      after: kuFor(player.dob, to.ref, to.rule),
    }))
    .filter((c) => c.before !== c.after);
}
