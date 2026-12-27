"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Note } from "@/components/ui/display";
import { KV } from "@/components/ui/extra";
import { Select } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { downloadCsv, type Cell } from "@/lib/csv";
import { financeReport, type LedgerRow } from "@/lib/finance";
import { periode, rupiah, tanggalSaja } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { printSheet } from "@/store/print";
import { toast } from "@/store/toast";
import type { View } from "@/store/view";

const money = (n: number) => `${n < 0 ? "-" : ""}${rupiah(Math.abs(n))}`;
const HEADERS = ["Tanggal", "Keterangan", "Kategori", "Metode", "Masuk", "Keluar", "Bukti"];
const proofOf = (r: LedgerRow) => r.proof ?? (r.auto ? "Tagihan pemain" : "Belum ada");

export function FinanceReportDialog({ v, rows, months, month, onClose }: { v: View; rows: LedgerRow[]; months: string[]; month: string; onClose: () => void }) {
  const [from, setFrom] = useState(month);
  const [to, setTo] = useState(month);
  const [kind, setKind] = useState<"excel" | "pdf">("pdf");
  const { loading, run } = useServerAction();
  const r = financeReport(v, rows, from, to);
  const name = from === to ? periode(from) : `${periode(from)} – ${periode(to)}`;
  const summary: [string, number][] = [
    ["Saldo awal", r.opening],
    ...r.in.map((c): [string, number] => [`Masuk: ${c.name}`, c.amount]),
    ["Total uang masuk", r.totalIn],
    ...r.out.map((c): [string, number] => [`Keluar: ${c.name}`, c.amount]),
    ["Total uang keluar", r.totalOut],
    ["Selisih", r.totalIn - r.totalOut],
    ["Saldo akhir", r.closing],
  ];
  const lines = (cell: (n: number) => Cell): Cell[][] => r.rows.map((x) => [tanggalSaja(x.date), x.desc, x.category, x.method, x.type === "in" ? cell(x.amount) : "", x.type === "out" ? cell(x.amount) : "", proofOf(x)]);
  const make = (k: "excel" | "pdf") => {
    setKind(k);
    void run(() => {
      if (k === "excel") {
        downloadCsv(`laporan-keuangan-${from}${from === to ? "" : `_${to}`}.csv`, ["Laporan keuangan", v.club.name], [["Periode", name], [], ...summary, [], HEADERS, ...lines((n) => n)]);
        toast("Laporan keuangan diunduh");
      } else printSheet({ title: "Laporan keuangan", sub: name, summary: summary.map(([label, n]) => [label, money(n)]), headers: HEADERS, rows: lines(money) });
      onClose();
    });
  };
  const options = (list: string[]) => list.map((m) => <option key={m} value={m}>{periode(m)}</option>);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Unduh laporan keuangan" footer={<><Button variant="secondary" loading={loading && kind === "excel"} disabled={loading || !r.rows.length} onClick={() => make("excel")}>Excel</Button><Button loading={loading && kind === "pdf"} disabled={loading || !r.rows.length} onClick={() => make("pdf")}>PDF</Button></>}>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <Select label="Dari bulan" value={from} onChange={(e) => { setFrom(e.target.value); if (e.target.value > to) setTo(e.target.value); }}>{options(months)}</Select>
          <Select label="Sampai bulan" value={to} onChange={(e) => setTo(e.target.value)}>{options(months.filter((m) => m >= from))}</Select>
        </div>
        <div className="flex flex-col gap-2.5 rounded-control bg-canvas p-4">
          <KV label="Saldo awal">{money(r.opening)}</KV>
          <KV label="Uang masuk">{money(r.totalIn)}</KV>
          <KV label="Uang keluar">{money(r.totalOut)}</KV>
          <KV label="Saldo akhir">{money(r.closing)}</KV>
        </div>
        {to === v.period && <p className="t-caption text-ink-2">{periode(to)} dihitung sampai {tanggalSaja(v.today)}.</p>}
        {r.noProof > 0 && <Note tone="warning">{r.noProof} catatan belum ada bukti. Laporan tetap bisa diunduh.</Note>}
        {!r.rows.length && <p className="t-small text-ink-2">Belum ada transaksi di periode ini.</p>}
      </div>
    </Dialog>
  );
}
