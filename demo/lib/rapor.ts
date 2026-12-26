import type { Assessment } from "@/store/types";

/** Rata-rata seluruh aspek, satu desimal: "3,8" */
export function averageScore(a: Assessment) {
  const s = Object.values(a.scores);
  return (s.reduce((n, x) => n + x, 0) / s.length).toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}
