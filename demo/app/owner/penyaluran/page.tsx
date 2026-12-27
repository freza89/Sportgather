"use client";
import { ArrowDownLeft, ArrowUpRight, Download, Receipt } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { BalanceCard } from "@/components/features/balance-card";
import { Breakdown } from "@/components/features/breakdown";
import { CashflowChart } from "@/components/features/cashflow-chart";
import { FinanceReportDialog } from "@/components/features/finance-report-dialog";
import { MonthSwitcher } from "@/components/features/month-switcher";
import { ProofView } from "@/components/features/proof-view";
import { TransactionDialog } from "@/components/features/transaction-dialog";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState, Note, StatCard } from "@/components/ui/display";
import { MoreMenu } from "@/components/ui/extra";
import { Select } from "@/components/ui/form";
import { Chip, Tabs } from "@/components/ui/nav";
import { Table } from "@/components/ui/table";
import { cn } from "@/lib/cn";
import { downloadCsv } from "@/lib/csv";
import { lacksProof, lastMonths, ledger, monthFlow, sumOf, type LedgerRow } from "@/lib/finance";
import { bulanPendek, periode, rupiah, rupiahRingkas, tanggalSaja } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { removeTransaction, restoreTransaction } from "@/store/actions/money";
import { toast } from "@/store/toast";
import { useView } from "@/store/view";

type Tab = "ringkasan" | "transaksi";
type Kind = "all" | "in" | "out";
const TABS: { value: Tab; label: string }[] = [{ value: "ringkasan", label: "Ringkasan" }, { value: "transaksi", label: "Transaksi" }];
const signed = (n: number) => `${n < 0 ? "-" : ""}${rupiahRingkas(Math.abs(n))}`;

function Amount({ r }: { r: LedgerRow }) {
  return <span className={cn("t-medium whitespace-nowrap", r.type === "in" && "text-success")}>{r.type === "in" ? "+" : "-"}{rupiah(r.amount)}</span>;
}

function KeuanganPage({ initial, from }: { initial: Tab; from: { month: string | null; kind: string | null; category: string | null } }) {
  const v = useView();
  const [tab, setTab] = useState<Tab>(initial);
  const [month, setMonth] = useState(from.month && lastMonths(v.period).includes(from.month) ? from.month : v.period);
  const [kind, setKind] = useState<Kind>(from.kind === "in" || from.kind === "out" ? from.kind : "all");
  const [category, setCategory] = useState(from.category ?? "");
  const [form, setForm] = useState<{ type: "in" | "out"; row?: LedgerRow } | null>(null);
  const [report, setReport] = useState(false);
  const [proof, setProof] = useState<LedgerRow | null>(null);
  const { run } = useServerAction();
  const all = useMemo(() => ledger(v), [v]);
  const months = lastMonths(v.period);
  const flows = months.map((m) => monthFlow(all, m));
  const rows = all.filter((r) => r.date.startsWith(month));
  const at = months.indexOf(month);
  const now = flows[at];
  const before = flows[at - 1];
  const net = now.in - now.out;
  const listed = rows.filter((r) => (kind === "all" || r.type === kind) && (!category || r.category === category));
  const categories = [...new Set(rows.filter((r) => kind === "all" || r.type === kind).map((r) => r.category))].sort();
  const open = (k: Kind, c = "") => { setKind(k); setCategory(c); setTab("transaksi"); };
  const versus = (k: "in" | "out") => (before ? `${bulanPendek(before.period)}: ${rupiahRingkas(before[k])}` : undefined);
  const remove = (r: LedgerRow) => run(() => { removeTransaction(r); toast("Catatan dihapus", { tone: "info", action: { label: "Urungkan", onClick: () => restoreTransaction(r) } }); });
  const download = () => {
    downloadCsv(`keuangan-${month}.csv`, ["Tanggal", "Keterangan", "Kategori", "Metode", "Masuk", "Keluar", "Bukti"], listed.map((r) => [tanggalSaja(r.date), r.desc, r.category, r.method, r.type === "in" ? r.amount : "", r.type === "out" ? r.amount : "", r.proof ?? (r.auto ? "Tagihan pemain" : "Belum ada")]));
    toast(`${listed.length} transaksi diunduh`);
  };
  const noProof = rows.filter(lacksProof).length;
  const first = <><Button variant="secondary" onClick={() => setForm({ type: "in" })}>Catat pemasukan</Button><Button onClick={() => setForm({ type: "out" })}>Catat pengeluaran</Button></>;

  return (
    <>
      <PageHeader title="Keuangan" sub="Uang masuk, uang keluar, dan saldo klub">{all.length > 0 && <Button variant="secondary" onClick={() => setReport(true)}><Download size={18} strokeWidth={1.75} aria-hidden /> Unduh laporan</Button>}{first}</PageHeader>
      <div className="relative">
        <Tabs label="Keuangan" tabs={TABS} value={tab} onChange={setTab} />
        <div className="absolute top-0 right-0"><MonthSwitcher months={months} value={month} onChange={(m) => { setMonth(m); setCategory(""); }} /></div>
      </div>

      {all.length === 0 && <Card><EmptyState icon={Receipt} title="Belum ada uang masuk atau keluar" desc="Iuran yang lunas masuk otomatis. Pengeluaran seperti sewa lapangan dan honor pelatih bisa Anda catat sendiri.">{first}</EmptyState></Card>}

      {tab === "ringkasan" && all.length > 0 && (
        <>
          <BalanceCard v={v} rows={all} />
          <div className="grid grid-cols-3 gap-5">
            <StatCard label={`Uang masuk ${periode(month)}`} value={rupiahRingkas(now.in)} hint={versus("in")} />
            <StatCard label={`Uang keluar ${periode(month)}`} value={rupiahRingkas(now.out)} hint={versus("out")} />
            <StatCard label="Selisih (masuk - keluar)" value={signed(net)} hint={net < 0 ? "Lebih besar pengeluaran" : "Lebih besar pemasukan"} hintTone={net < 0 ? "danger" : "success"} />
          </div>
          <Card className="flex flex-col gap-5"><h2 className="t-h3">Uang masuk dan keluar, 6 bulan terakhir</h2><CashflowChart data={flows} selected={month} onSelect={setMonth} /></Card>
          <div className="grid grid-cols-2 items-start gap-5">
            <Breakdown title="Uang masuk dari mana" type="in" rows={rows} onPick={(c) => open("in", c)} />
            <Breakdown title="Uang keluar untuk apa" type="out" rows={rows} onPick={(c) => open("out", c)} />
          </div>
          <Card className="flex flex-col">
            <div className="flex items-center justify-between"><h2 className="t-h3">Transaksi terbaru</h2><Button variant="ghost" onClick={() => open("all")}>Lihat semua</Button></div>
            {rows.length === 0 && <p className="t-small py-4 text-ink-2">Belum ada transaksi di bulan ini.</p>}
            <ul>{rows.slice(0, 5).map((r) => (
              <li key={r.id} className="flex items-center gap-3 border-t border-line py-3">
                <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-icon", r.type === "in" ? "bg-success-bg text-success" : "bg-canvas text-ink-2")}>{r.type === "in" ? <ArrowDownLeft size={18} strokeWidth={1.75} aria-hidden /> : <ArrowUpRight size={18} strokeWidth={1.75} aria-hidden />}</span>
                <span className="min-w-0 flex-1"><span className="t-medium block">{r.desc}</span><span className="t-caption text-ink-2">{r.category} · {tanggalSaja(r.date)}</span></span>
                <Amount r={r} />
              </li>
            ))}</ul>
          </Card>
          <p className="t-caption text-ink-2">Iuran transfer dihitung setelah admin memastikan uangnya masuk ke rekening klub. Pengeluaran dan pemasukan lain adalah angka contoh.</p>
        </>
      )}

      {tab === "transaksi" && all.length > 0 && (
        <>
          <div className="flex items-end justify-between gap-4">
            <div className="flex gap-2">{([["all", "Semua"], ["in", "Masuk"], ["out", "Keluar"]] as const).map(([k, l]) => <Chip key={k} active={kind === k} onClick={() => { setKind(k); setCategory(""); }}>{l}</Chip>)}</div>
            <div className="flex items-end gap-3">
              <div className="w-56"><Select label="Kategori" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">Semua kategori</option>{categories.map((c) => <option key={c}>{c}</option>)}</Select></div>
              <Button variant="secondary" disabled={!listed.length} onClick={download}>Unduh Excel</Button>
            </div>
          </div>
          {noProof > 0 && <Note tone="warning">{noProof} catatan di {periode(month)} belum ada bukti. Klik Lengkapi untuk mengunggahnya.</Note>}
          <Table caption={`Transaksi ${periode(month)}`} rows={listed} rowKey={(r) => r.id} empty={<EmptyState icon={Receipt} title="Tidak ada transaksi yang cocok" />} columns={[
            { key: "d", header: "Tanggal", width: 130, cell: (r) => tanggalSaja(r.date) },
            { key: "k", header: "Keterangan", cell: (r) => <span><span className="t-medium block">{r.desc}</span>{r.by && r.by !== v.demoUsers.owner && <span className="t-caption text-ink-2">Dicatat {v.staffer(r.by)?.name}</span>}</span> },
            { key: "c", header: "Kategori", cell: (r) => <Badge>{r.category}</Badge> },
            { key: "m", header: "Metode", cell: (r) => r.method },
            { key: "b", header: "Bukti", cell: (r) => r.auto ? <span className="t-caption text-ink-2">Di tagihan</span> : r.proof ? <Button variant="ghost" aria-label={`Lihat bukti ${r.desc}`} onClick={() => setProof(r)}>Lihat</Button> : <Button variant="secondary" aria-label={`Lengkapi bukti ${r.desc}`} onClick={() => setForm({ type: r.type, row: r })}>Lengkapi</Button> },
            { key: "i", header: "Masuk", align: "right", cell: (r) => (r.type === "in" ? <Amount r={r} /> : "") },
            { key: "o", header: "Keluar", align: "right", cell: (r) => (r.type === "out" ? <Amount r={r} /> : "") },
            { key: "a", header: <span className="sr-only">Aksi</span>, width: 88, cell: (r) => r.auto ? <span className="t-caption text-ink-2">Otomatis</span> : <MoreMenu label={`Aksi untuk ${r.desc}`} items={[{ label: "Ubah", onSelect: () => setForm({ type: r.type, row: r }) }, { label: "Hapus", danger: true, onSelect: () => void remove(r) }]} /> },
          ]} />
          <div className="flex justify-end gap-8 pr-4"><p className="t-small text-ink-2">Total masuk <span className="t-medium text-success">{rupiah(sumOf(listed, "in"))}</span></p><p className="t-small text-ink-2">Total keluar <span className="t-medium text-ink">{rupiah(sumOf(listed, "out"))}</span></p></div>
        </>
      )}
      {report && <FinanceReportDialog v={v} rows={all} months={months} month={month} onClose={() => setReport(false)} />}
      <ProofView row={proof} onClose={() => setProof(null)} />
      {form && <TransactionDialog type={form.type} row={form.row} today={v.today} since={v.openingBalance.date} onClose={(d) => { setForm(null); if (d && months.includes(d.slice(0, 7))) setMonth(d.slice(0, 7)); }} />}
    </>
  );
}

function WithTab() {
  const q = useSearchParams();
  const tab = q.get("tab");
  const initial = TABS.find((t) => t.value === tab)?.value ?? "ringkasan";
  return <KeuanganPage key={q.toString()} initial={initial} from={{ month: q.get("bulan"), kind: q.get("jenis"), category: q.get("kategori") }} />;
}

export default function Page() {
  return <Suspense><WithTab /></Suspense>;
}
