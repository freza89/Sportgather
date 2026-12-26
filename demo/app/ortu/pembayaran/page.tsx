"use client";
import { Check, Wallet } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { MobilePage } from "@/components/shell/mobile-shell";
import { ButtonLink } from "@/components/ui/button";
import { Card, EmptyState } from "@/components/ui/display";
import { IconBox } from "@/components/ui/extra";
import { Chip } from "@/components/ui/nav";
import { namaDepan, rupiah, tanggalSaja } from "@/lib/format";
import { invoiceLabel } from "@/store/actions/money";
import { useView } from "@/store/view";

export default function PembayaranPage() {
  const v = useView();
  const [only, setOnly] = useState<string | null>(null);
  const kids = v.kids.filter((k) => !only || k.id === only);
  const ids = new Set(kids.map((k) => k.id));
  const unpaid = v.invoices.filter((i) => ids.has(i.playerId) && i.status !== "paid");
  const history = v.paymentHistory.filter((h) => ids.has(h.playerId)).toSorted((a, b) => b.date.localeCompare(a.date));
  const name = (id: string) => namaDepan(v.player(id)?.name ?? "");
  const sibling = kids.find((k) => v.invoices.some((i) => i.playerId === k.id && i.note?.startsWith("Diskon saudara")));
  const percent = v.discounts.find((d) => d.id === "d_sibling")?.percent;

  return (
    <MobilePage title="Pembayaran" sub={only ? name(only) : "Semua anak"}>
      {v.kids.length > 0 && <div className="flex shrink-0 flex-wrap gap-x-2"><Chip active={!only} onClick={() => setOnly(null)}>Semua</Chip>{v.kids.map((k) => <Chip key={k.id} active={only === k.id} onClick={() => setOnly(k.id)}>{namaDepan(k.name)}</Chip>)}</div>}
      {unpaid.map((i) => (
        <div key={i.id} className="flex shrink-0 items-center gap-3 rounded-card bg-warning-bg p-3.5">
          <span className="min-w-0 flex-1"><span className="t-caption-bold block text-warning">Belum dibayar</span><span className="t-medium">{name(i.playerId)} · {invoiceLabel(i)} · {rupiah(i.amount)}</span></span>
          <ButtonLink href={`/ortu/bayar/${i.id}`}>Bayar</ButtonLink>
        </div>
      ))}
      <h2 className="t-h3">Riwayat</h2>
      {history.length === 0 && <Card><EmptyState icon={Wallet} title="Belum ada pembayaran" desc="Kuitansi tersimpan di sini setelah Anda membayar." /></Card>}
      {history.map((h) => (
        <Card key={h.id} className="flex shrink-0 items-center gap-3 px-3.5 py-3">
          <IconBox icon={Check} tone="success" />
          <span className="min-w-0 flex-1"><span className="t-medium block">{name(h.playerId)} · {h.label}</span><span className="t-caption text-ink-2">{tanggalSaja(h.date)} · {h.method}</span></span>
          <span className="text-right"><span className="t-medium block">{rupiah(h.amount)}</span><Link href={`/ortu/kuitansi/${h.id}`} aria-label={`Kuitansi ${name(h.playerId)} ${h.label}`} className="t-caption-bold inline-flex min-h-6 items-center text-brand-dark hover:underline">Kuitansi ↓</Link></span>
        </Card>
      ))}
      {sibling && <p className="t-caption text-ink-2">{namaDepan(sibling.name)} mendapat diskon saudara {percent}%.</p>}
    </MobilePage>
  );
}
