"use client";
import { Check, Download, Wallet } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BankAccountCard } from "@/components/features/bank-account-card";
import { MobilePage } from "@/components/shell/mobile-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge, Card, EmptyState, Note } from "@/components/ui/display";
import { IconBox } from "@/components/ui/extra";
import { Chip, Tabs } from "@/components/ui/nav";
import { namaDepan, rupiah, tanggalSaja } from "@/lib/format";
import { invoiceLabel } from "@/store/actions/money";
import { printSheet } from "@/store/print";
import type { Invoice } from "@/store/types";
import { useView } from "@/store/view";

type Tab = "tagihan" | "riwayat" | "cara";
const STEPS = ["Transfer sesuai jumlah tagihan ke rekening klub.", "Buka tagihannya, lalu kirim foto bukti transfer.", "Admin mengecek uang masuk. Kuitansi dikirim ke WhatsApp Anda."];

export default function PembayaranPage() {
  const v = useView();
  const [tab, setTab] = useState<Tab>("tagihan");
  const [only, setOnly] = useState<string | null>(null);
  const kids = v.kids.filter((k) => !only || k.id === only);
  const ids = new Set(kids.map((k) => k.id));
  const unpaid = v.invoices.filter((i) => ids.has(i.playerId) && i.status !== "paid");
  const due = unpaid.filter((i) => !i.proof);
  const history = v.paymentHistory.filter((h) => ids.has(h.playerId)).toSorted((a, b) => b.date.localeCompare(a.date));
  const name = (id: string) => namaDepan(v.player(id)?.name ?? "");
  const sibling = kids.find((k) => v.invoices.some((i) => i.playerId === k.id && i.note?.startsWith("Diskon saudara")));
  const percent = v.discounts.find((d) => d.id === "d_sibling")?.percent;
  const bank = v.club.bankAccount;
  const print = (i: Invoice) => printSheet({ title: "Tagihan iuran", sub: v.club.name, headers: ["Keterangan", ""], rows: [["Pemain", v.player(i.playerId)?.name], ["Tagihan", invoiceLabel(i)], ["Jatuh tempo", tanggalSaja(i.due)], ["Total", rupiah(i.amount)], ...(bank.status === "none" ? [] : [["Transfer ke", `${bank.bank} ${bank.number} a.n. ${bank.holder}`]])] });

  return (
    <MobilePage title="Pembayaran" sub={only ? name(only) : "Semua anak"}>
      <div className="shrink-0"><Tabs label="Pembayaran" value={tab} onChange={setTab} tabs={[{ value: "tagihan", label: "Tagihan" }, { value: "riwayat", label: "Riwayat" }, { value: "cara", label: "Cara bayar" }]} /></div>
      {tab !== "cara" && v.kids.length > 0 && <div className="flex shrink-0 flex-wrap gap-x-2"><Chip active={!only} onClick={() => setOnly(null)}>Semua</Chip>{v.kids.map((k) => <Chip key={k.id} active={only === k.id} onClick={() => setOnly(k.id)}>{namaDepan(k.name)}</Chip>)}</div>}

      {tab === "tagihan" && (
        <>
          <Card tone="navy" className="flex shrink-0 flex-col gap-1 p-4">
            <p className="t-caption text-navy-muted">Total belum dibayar</p>
            <p className="t-stat">{rupiah(due.reduce((n, i) => n + i.amount, 0))}</p>
            <p className="t-small text-navy-muted">{due.length ? `${due.length} tagihan belum dibayar` : unpaid.length ? "Bukti transfer sedang dicek admin" : "Semua tagihan sudah lunas"}</p>
          </Card>
          {unpaid.map((i) => (
            <Card key={i.id} className="flex shrink-0 flex-col gap-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <span><span className="t-h3 block">{invoiceLabel(i)}</span><span className="t-caption text-ink-2">{v.player(i.playerId)?.name} · {v.pkg(i.packageId)?.name}</span></span>
                <Badge tone={i.proof ? "info" : i.proofRejected || i.status === "overdue" ? "danger" : "warning"}>{i.proof ? "Dicek admin" : i.proofRejected ? "Bukti ditolak" : i.status === "overdue" ? "Terlambat" : "Belum dibayar"}</Badge>
              </div>
              <div className="flex items-end justify-between"><span className="t-h2">{rupiah(i.amount)}</span><span className="t-caption text-ink-2">Jatuh tempo {tanggalSaja(i.due)}</span></div>
              <ButtonLink block variant={i.proof ? "secondary" : "primary"} href={`/ortu/bayar/${i.id}`}>{i.proof ? "Lihat status" : "Bayar sekarang"}</ButtonLink>
              <Button block variant="ghost" onClick={() => print(i)}><Download size={18} strokeWidth={1.75} aria-hidden /> Unduh tagihan</Button>
            </Card>
          ))}
          {sibling && <p className="t-caption text-ink-2">{namaDepan(sibling.name)} mendapat diskon saudara {percent}%.</p>}
        </>
      )}

      {tab === "riwayat" && (
        <>
          {history.length === 0 && <Card><EmptyState icon={Wallet} title="Belum ada pembayaran" desc="Kuitansi tersimpan di sini setelah pembayaran diterima klub." /></Card>}
          {history.map((h) => (
            <Card key={h.id} className="flex shrink-0 items-center gap-3 px-3.5 py-3">
              <IconBox icon={Check} tone="success" />
              <span className="min-w-0 flex-1"><span className="t-medium block">{name(h.playerId)} · {h.label}</span><span className="t-caption text-ink-2">{tanggalSaja(h.date)} · {h.method}</span></span>
              <span className="text-right"><span className="t-medium block">{rupiah(h.amount)}</span><Link href={`/ortu/kuitansi/${h.id}`} aria-label={`Kuitansi ${name(h.playerId)} ${h.label}`} className="t-caption-bold inline-flex min-h-6 items-center text-brand-dark hover:underline">Kuitansi ↓</Link></span>
            </Card>
          ))}
        </>
      )}

      {tab === "cara" && (
        <>
          <h2 className="t-h3">Transfer ke rekening klub</h2>
          {bank.status === "none" ? <Note tone="warning">Klub belum mengisi rekening. Sementara ini bayar tunai ke admin.</Note> : <><BankAccountCard bank={bank} /><Note tone="warning">Demo: ini rekening contoh. Jangan transfer uang sungguhan.</Note></>}
          <Card className="shrink-0 p-4"><ol className="flex flex-col gap-3">{STEPS.map((s, i) => <li key={s} className="flex gap-3"><span className="t-caption-bold flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand-dark">{i + 1}</span><span className="t-body">{s}</span></li>)}</ol></Card>
          <h2 className="t-h3">Tunai</h2>
          <p className="t-body text-ink-2">Serahkan ke admin klub. Admin mencatatnya, lalu kuitansi dikirim ke WhatsApp Anda.</p>
        </>
      )}
    </MobilePage>
  );
}
