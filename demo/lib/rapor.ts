import type { Assessment } from "@/store/types";

export function averageValue(a: Assessment) {
  const s = Object.values(a.scores);
  return s.reduce((n, x) => n + x, 0) / s.length;
}
/** Rata-rata seluruh aspek, satu desimal: "3,8" */
export const averageScore = (a: Assessment) => averageValue(a).toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
