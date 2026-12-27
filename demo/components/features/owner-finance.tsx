"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Breakdown } from "./breakdown";
import { CashflowChart } from "./cashflow-chart";
import { MonthSwitcher } from "./month-switcher";
import { Card, StatCard } from "@/components/ui/display";
import { balance, lastMonths, ledger, monthFlow } from "@/lib/finance";
import { bulanPendek, periode, persen, rupiahRingkas, tanggalBulan, tanggalSaja } from "@/lib/format";
import type { View } from "@/store/view";

const signed = (n: number) => `${n < 0 ? "-" : ""}${rupiahRingkas(Math.abs(n))}`;

/** Bagian keuangan di dashboard owner. Pemilih bulan hanya berlaku untuk bagian ini. */
export function OwnerFinance({ v }: { v: View }) {
  const router = useRouter();
  const [month, setMonth] = useState(v.period);
  const all = useMemo(() => ledger(v), [v]);
  if (!all.length) return null;
  const months = lastMonths(v.period);
  const flows = months.map((m) => monthFlow(all, m));
  const at = months.indexOf(month);
  const now = flows[at];
  const before = flows[at - 1];
  const net = now.in - now.out;
  const link = `/owner/penyaluran/?tab=transaksi&bulan=${month}`;
  /** Bulan berjalan belum lengkap, jadi tidak diberi persentase naik/turun. */
  const versus = (k: "in" | "out") => {
    if (month === v.period) return `Sampai ${tanggalBulan(v.today)}${before ? ` · ${bulanPendek(before.period)} ${rupiahRingkas(before[k])}` : ""}`;
    if (!before?.[k]) return undefined;
    const d = now[k] / before[k] - 1;
    return `${d >= 0 ? "Naik" : "Turun"} ${persen(Math.abs(d))} dibanding ${bulanPendek(before.period)}`;
  };
  return (
    <>
      <div className="flex items-center justify-between"><h2 className="t-h2">Keuangan klub</h2><MonthSwitcher months={months} value={month} onChange={setMonth} /></div>
      <div className="grid grid-cols-4 gap-5">
        <Link href={`${link}&jenis=in`} className="rounded-card"><StatCard label="Uang masuk" value={rupiahRingkas(now.in)} hint={versus("in")} /></Link>
        <Link href={`${link}&jenis=out`} className="rounded-card"><StatCard label="Uang keluar" value={rupiahRingkas(now.out)} hint={versus("out")} /></Link>
        <StatCard label="Selisih (masuk - keluar)" value={signed(net)} hint={net < 0 ? "Lebih besar pengeluaran" : `Margin ${persen(now.in ? net / now.in : 0)}`} hintTone={net < 0 ? "danger" : "success"} />
        <Link href="/owner/penyaluran" className="rounded-card"><StatCard label="Saldo klub" value={signed(balance(v, all))} hint={`Per ${tanggalSaja(v.today)}`} /></Link>
      </div>
      <div className="grid grid-cols-[3fr_2fr] gap-5">
        <Card className="flex flex-col gap-5"><h2 className="t-h3">Uang masuk dan keluar, 6 bulan terakhir</h2><CashflowChart data={flows} selected={month} onSelect={setMonth} /></Card>
        <Breakdown title={`Uang masuk ${periode(month)}`} type="in" rows={all.filter((r) => r.date.startsWith(month))} onPick={(c) => router.push(`${link}&jenis=in&kategori=${encodeURIComponent(c)}`)} />
      </div>
    </>
  );
}
