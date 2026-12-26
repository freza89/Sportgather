import type { Player, Team } from "@/store/types";
import { hariTanggal, tambahHari } from "./format";

/**
 * Riwayat latihan contoh 30 hari terakhir. Hari latihan dari slot tim, jumlah hadir mengikuti
 * persentase kehadiran pemain, sebarannya tetap untuk pemain yang sama.
 */
export function attendanceHistory(player: Player, team: Team | undefined, today: string) {
  if (!team || player.attendance30d === null) return [];
  const days = new Set(team.slots.map((s) => s.split(" ")[0]));
  const dates = Array.from({ length: 30 }, (_, i) => tambahHari(today, i - 30)).filter((d) => days.has(hariTanggal(d).hari));
  const absent = Math.round((1 - player.attendance30d) * dates.length);
  const seed = [...player.id].reduce((n, c) => n + c.charCodeAt(0), 0);
  const off = new Set(Array.from({ length: absent }, (_, i) => (seed + i * 3) % dates.length));
  return dates.map((date, i) => ({ date, present: !off.has(i) }));
}
