import type { Invoice, Player } from "@/store/types";

export const activePlayers = (players: Player[]) => players.filter((p) => p.status === "active");

export function attendanceRate(players: Player[]) {
  const rates = activePlayers(players).flatMap((p) => (p.attendance30d === null ? [] : [p.attendance30d]));
  return rates.length ? rates.reduce((sum, r) => sum + r, 0) / rates.length : 0;
}

/** Hanya iuran bulanan periode tersebut; tagihan pendaftaran tidak ikut dihitung. */
export function duesSummary(invoices: Invoice[], period: string) {
  const dues = invoices.filter((i) => i.period === period && i.packageId !== "fee_reg_once");
  const pick = (status: Invoice["status"]) => {
    const rows = dues.filter((i) => i.status === status);
    return { count: rows.length, amount: rows.reduce((sum, i) => sum + i.amount, 0) };
  };
  const total = dues.reduce((sum, i) => sum + i.amount, 0);
  const paid = pick("paid");
  return { total, paid, pending: pick("pending"), overdue: pick("overdue"), paidRate: total ? paid.amount / total : 0 };
}
