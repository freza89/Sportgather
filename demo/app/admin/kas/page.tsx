"use client";
import { Receipt } from "lucide-react";
import { useState } from "react";
import { MonthSwitcher } from "@/components/features/month-switcher";
import { ProofView } from "@/components/features/proof-view";
import { TransactionDialog } from "@/components/features/transaction-dialog";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState, Note, StatCard } from "@/components/ui/display";
import { MoreMenu } from "@/components/ui/extra";
import { Chip } from "@/components/ui/nav";
import { Table } from "@/components/ui/table";
import { cn } from "@/lib/cn";
import { lacksProof, lastMonths, sumOf } from "@/lib/finance";
import { periode, rupiah, rupiahRingkas, tanggalSaja } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { removeTransaction, restoreTransaction } from "@/store/actions/money";
import { toast } from "@/store/toast";
import type { Transaction } from "@/store/types";
import { useView } from "@/store/view";

/** Admin hanya melihat catatannya sendiri; buku kas lengkap dan saldo khusus owner. */
export default function KasPage() {
  const v = useView();
  const [month, setMonth] = useState(v.period);
  const [kind, setKind] = useState<"all" | "in" | "out">("all");
  const [form, setForm] = useState<{ type: "in" | "out"; row?: Transaction } | null>(null);
  const [proof, setProof] = useState<Transaction | null>(null);
  const { run } = useServerAction();
  const months = lastMonths(v.period);
  const mine = v.transactions.filter((t) => t.by === v.demoUsers.admin).toSorted((a, b) => b.date.localeCompare(a.date));
  const rows = mine.filter((t) => t.date.startsWith(month));
  const listed = rows.filter((t) => kind === "all" || t.type === kind);
  const count = (k: "in" | "out") => rows.filter((t) => t.type === k).length;
  const noProof = rows.filter(lacksProof).length;
  const buttons = <><Button variant="secondary" onClick={() => setForm({ type: "in" })}>Catat pemasukan</Button><Button onClick={() => setForm({ type: "out" })}>Catat pengeluaran</Button></>;
  const remove = (t: Transaction) => run(() => { removeTransaction(t); toast("Catatan dihapus", { tone: "info", action: { label: "Urungkan", onClick: () => restoreTransaction(t) } }); });
  return (
    <>
      <PageHeader title="Kas klub" sub="Pemasukan dan pengeluaran yang Anda catat">{buttons}</PageHeader>
      <Note>Setiap catatan wajib disertai bukti dan langsung terlihat oleh owner di Keuangan. Iuran pemain tidak perlu dicatat di sini karena masuk otomatis saat tagihan lunas.</Note>
      {mine.length === 0 ? (
        <Card><EmptyState icon={Receipt} title="Belum ada catatan" desc="Catat pembelian, biaya operasional, atau uang masuk selain iuran.">{buttons}</EmptyState></Card>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <div className="flex gap-2">{([["all", "Semua"], ["in", "Masuk"], ["out", "Keluar"]] as const).map(([k, l]) => <Chip key={k} active={kind === k} onClick={() => setKind(k)}>{l}</Chip>)}</div>
            <MonthSwitcher months={months} value={month} onChange={setMonth} />
          </div>
          <div className="grid grid-cols-3 gap-5">
            <StatCard label="Pemasukan dicatat" value={rupiahRingkas(sumOf(rows, "in"))} hint={`${count("in")} catatan`} />
            <StatCard label="Pengeluaran dicatat" value={rupiahRingkas(sumOf(rows, "out"))} hint={`${count("out")} catatan`} />
            <StatCard label="Belum ada bukti" value={String(noProof)} hint={noProof ? "Klik Lengkapi di tabel" : "Semua sudah berbukti"} hintTone={noProof ? "danger" : "success"} />
          </div>
          <Table caption={`Catatan kas ${periode(month)}`} rows={listed} rowKey={(t) => t.id} empty={<EmptyState icon={Receipt} title={`Tidak ada catatan di ${periode(month)}`} />} columns={[
            { key: "d", header: "Tanggal", width: 130, cell: (t) => tanggalSaja(t.date) },
            { key: "k", header: "Keterangan", cell: (t) => <span className="t-medium">{t.desc}</span> },
            { key: "c", header: "Kategori", cell: (t) => <Badge>{t.category}</Badge> },
            { key: "m", header: "Metode", cell: (t) => t.method },
            { key: "b", header: "Bukti", cell: (t) => t.proof ? <Button variant="ghost" aria-label={`Lihat bukti ${t.desc}`} onClick={() => setProof(t)}>Lihat</Button> : <Button variant="secondary" aria-label={`Lengkapi bukti ${t.desc}`} onClick={() => setForm({ type: t.type, row: t })}>Lengkapi</Button> },
            { key: "n", header: "Nominal", align: "right", cell: (t) => <span className={cn("t-medium whitespace-nowrap", t.type === "in" && "text-success")}>{t.type === "in" ? "+" : "-"}{rupiah(t.amount)}</span> },
            { key: "a", header: <span className="sr-only">Aksi</span>, width: 72, cell: (t) => <MoreMenu label={`Aksi untuk ${t.desc}`} items={[{ label: "Ubah", onSelect: () => setForm({ type: t.type, row: t }) }, { label: "Hapus", danger: true, onSelect: () => void remove(t) }]} /> },
          ]} />
        </>
      )}
      <ProofView row={proof} onClose={() => setProof(null)} />
      {form && <TransactionDialog type={form.type} row={form.row} today={v.today} since={v.openingBalance.date} onClose={(d) => { setForm(null); if (d && months.includes(d.slice(0, 7))) setMonth(d.slice(0, 7)); }} />}
    </>
  );
}
