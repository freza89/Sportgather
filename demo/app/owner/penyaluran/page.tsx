"use client";
import { ArrowDownLeft, ArrowUpRight, ChevronLeft, ChevronRight, Receipt } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { BalanceCard } from "@/components/features/balance-card";
import { CashflowChart } from "@/components/features/cashflow-chart";
import { PayoutTab } from "@/components/features/payout-tab";
import { TransactionDialog } from "@/components/features/transaction-dialog";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button, IconButton } from "@/components/ui/button";
import { Badge, Card, EmptyState, Note, StatCard } from "@/components/ui/display";
import { MoreMenu } from "@/components/ui/extra";
import { Select } from "@/components/ui/form";
import { Chip, Tabs } from "@/components/ui/nav";
import { Table } from "@/components/ui/table";
import { cn } from "@/lib/cn";
import { downloadCsv } from "@/lib/csv";
import { byCategory, lastMonths, ledger, sumOf, type LedgerRow } from "@/lib/finance";
import { bulanPendek, periode, persen, rupiah, rupiahRingkas, tanggalSaja } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { finishBankVerification } from "@/store/actions/club";
import { removeTransaction, restoreTransaction } from "@/store/actions/money";
import { toast } from "@/store/toast";
import { useView } from "@/store/view";

type Tab = "ringkasan" | "transaksi" | "penyaluran";
type Kind = "all" | "in" | "out";
const TABS: { value: Tab; label: string }[] = [{ value: "ringkasan", label: "Ringkasan" }, { value: "transaksi", label: "Transaksi" }, { value: "penyaluran", label: "Penyaluran" }];
const signed = (n: number) => `${n < 0 ? "-" : ""}${rupiahRingkas(Math.abs(n))}`;

function Amount({ r }: { r: LedgerRow }) {
  return <span className={cn("t-medium whitespace-nowrap", r.type === "in" && "text-success")}>{r.type === "in" ? "+" : "-"}{rupiah(r.amount)}</span>;
}

function Breakdown({ title, type, rows, onPick }: { title: string; type: "in" | "out"; rows: LedgerRow[]; onPick: (category: string) => void }) {
  const items = byCategory(rows, type);
  const total = sumOf(rows, type);
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between"><h2 className="t-h3">{title}</h2><span className="t-medium">{rupiah(total)}</span></div>
      {!items.length && <p className="t-small py-4 text-ink-2">Belum ada catatan di bulan ini.</p>}
      <ul className="flex flex-col gap-1">
        {items.map((c) => (
          <li key={c.name}>
            <button type="button" onClick={() => onPick(c.name)} aria-label={`${c.name} ${rupiah(c.amount)}. Lihat transaksi`} className="-mx-2 flex w-[calc(100%+16px)] flex-col gap-1.5 rounded-control p-2 text-left hover:bg-canvas">
              <span className="flex w-full justify-between gap-3"><span className="t-small">{c.name}</span><span className="t-small text-ink-2">{rupiah(c.amount)} · {persen(c.amount / total)}</span></span>
              <span className="h-2 w-full overflow-hidden rounded-full bg-line"><span className={cn("block h-full rounded-full", type === "in" ? "bg-brand" : "bg-navy-700")} style={{ width: `${(c.amount / items[0].amount) * 100}%` }} /></span>
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function KeuanganPage({ initial }: { initial: Tab }) {
  const v = useView();
  const [tab, setTab] = useState<Tab>(initial);
  const [month, setMonth] = useState(v.period);
  const [kind, setKind] = useState<Kind>("all");
  const [category, setCategory] = useState("");
  const [form, setForm] = useState<{ type: "in" | "out"; row?: LedgerRow } | null>(null);
  const { loading, run } = useServerAction();
  const all = useMemo(() => ledger(v), [v]);
  const months = lastMonths(v.period);
  const flows = months.map((period) => { const r = all.filter((x) => x.date.startsWith(period)); return { period, in: sumOf(r, "in"), out: sumOf(r, "out") }; });
  const rows = all.filter((r) => r.date.startsWith(month));
  const at = months.indexOf(month);
  const now = flows[at];
  const before = flows[at - 1];
  const net = now.in - now.out;
  const next = v.waitingPayout;
  const held = next?.status === "held";
  const listed = rows.filter((r) => (kind === "all" || r.type === kind) && (!category || r.category === category));
  const categories = [...new Set(rows.filter((r) => kind === "all" || r.type === kind).map((r) => r.category))].sort();
  const open = (k: Kind, c = "") => { setKind(k); setCategory(c); setTab("transaksi"); };
  const versus = (k: "in" | "out") => (before ? `${bulanPendek(before.period)}: ${rupiahRingkas(before[k])}` : undefined);
  const remove = (r: LedgerRow) => run(() => { removeTransaction(r); toast("Catatan dihapus", { tone: "info", action: { label: "Urungkan", onClick: () => restoreTransaction(r) } }); });
  const download = () => {
    downloadCsv(`keuangan-${month}.csv`, ["Tanggal", "Keterangan", "Kategori", "Metode", "Masuk", "Keluar"], listed.map((r) => [tanggalSaja(r.date), r.desc, r.category, r.method, r.type === "in" ? r.amount : "", r.type === "out" ? r.amount : ""]));
    toast(`${listed.length} transaksi diunduh`);
  };
  const first = <><Button variant="secondary" onClick={() => setForm({ type: "in" })}>Catat pemasukan</Button><Button onClick={() => setForm({ type: "out" })}>Catat pengeluaran</Button></>;

  return (
    <>
      <PageHeader title="Keuangan" sub="Uang masuk, uang keluar, dan penyaluran dana klub">{first}</PageHeader>
      {held && (
        <Note tone="warning">
          <span className="flex flex-wrap items-center gap-x-4">
            Penyaluran ditahan: {next.heldReason}.
            <button type="button" disabled={loading} className="t-button h-8 underline underline-offset-4" onClick={() => run(() => { finishBankVerification(); toast("Rekening terverifikasi, penyaluran terjadwal lagi"); })}>
              {loading ? "Memverifikasi…" : "Simulasikan verifikasi selesai"}
            </button>
          </span>
        </Note>
      )}
      {!held && v.club.bankAccount.status === "pending" && <Note tone="warning">Pengajuan ganti rekening menunggu keputusan di halaman Persetujuan.</Note>}
      <div className="relative">
        <Tabs label="Keuangan" tabs={TABS} value={tab} onChange={setTab} />
        {tab !== "penyaluran" && (
          <div className="absolute top-0 right-0 flex items-center gap-1">
            <IconButton label="Bulan sebelumnya" className="hover:bg-line disabled:opacity-40" disabled={at <= 0} onClick={() => { setMonth(months[at - 1]); setCategory(""); }}><ChevronLeft size={18} strokeWidth={1.75} aria-hidden /></IconButton>
            <p className="t-h3 min-w-36 text-center" aria-live="polite">{periode(month)}</p>
            <IconButton label="Bulan berikutnya" className="hover:bg-line disabled:opacity-40" disabled={at >= months.length - 1} onClick={() => { setMonth(months[at + 1]); setCategory(""); }}><ChevronRight size={18} strokeWidth={1.75} aria-hidden /></IconButton>
          </div>
        )}
      </div>

      {tab === "penyaluran" && <PayoutTab v={v} />}
      {tab !== "penyaluran" && all.length === 0 && <Card><EmptyState icon={Receipt} title="Belum ada uang masuk atau keluar" desc="Iuran yang lunas masuk otomatis. Pengeluaran seperti sewa lapangan dan honor pelatih bisa Anda catat sendiri.">{first}</EmptyState></Card>}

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
          <p className="t-caption text-ink-2">Iuran dihitung saat orang tua membayar, sebelum cair ke rekening. Pengeluaran dan pemasukan lain adalah angka contoh.</p>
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
          <Table caption={`Transaksi ${periode(month)}`} rows={listed} rowKey={(r) => r.id} empty={<EmptyState icon={Receipt} title="Tidak ada transaksi yang cocok" />} columns={[
            { key: "d", header: "Tanggal", width: 130, cell: (r) => tanggalSaja(r.date) },
            { key: "k", header: "Keterangan", cell: (r) => <span className="t-medium">{r.desc}</span> },
            { key: "c", header: "Kategori", cell: (r) => <Badge>{r.category}</Badge> },
            { key: "m", header: "Metode", cell: (r) => r.method },
            { key: "i", header: "Masuk", align: "right", cell: (r) => (r.type === "in" ? <Amount r={r} /> : "") },
            { key: "o", header: "Keluar", align: "right", cell: (r) => (r.type === "out" ? <Amount r={r} /> : "") },
            { key: "a", header: <span className="sr-only">Aksi</span>, width: 88, cell: (r) => r.auto ? <span className="t-caption text-ink-2">Otomatis</span> : <MoreMenu label={`Aksi untuk ${r.desc}`} items={[{ label: "Ubah", onSelect: () => setForm({ type: r.type, row: r }) }, { label: "Hapus", danger: true, onSelect: () => void remove(r) }]} /> },
          ]} />
          <div className="flex justify-end gap-8 pr-4"><p className="t-small text-ink-2">Total masuk <span className="t-medium text-success">{rupiah(sumOf(listed, "in"))}</span></p><p className="t-small text-ink-2">Total keluar <span className="t-medium text-ink">{rupiah(sumOf(listed, "out"))}</span></p></div>
        </>
      )}
      {form && <TransactionDialog type={form.type} row={form.row} today={v.today} since={v.openingBalance.date} onClose={(d) => { setForm(null); if (d && months.includes(d.slice(0, 7))) setMonth(d.slice(0, 7)); }} />}
    </>
  );
}

function WithTab() {
  const tab = useSearchParams().get("tab");
  const initial = TABS.find((t) => t.value === tab)?.value ?? "ringkasan";
  return <KeuanganPage key={initial} initial={initial} />;
}

export default function Page() {
  return <Suspense><WithTab /></Suspense>;
}
