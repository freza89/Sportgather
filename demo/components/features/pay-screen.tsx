"use client";
import { Check, Clock, CreditCard, Landmark, QrCode, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { MidtransSheet, type PayKind } from "@/components/demo/midtrans-sheet";
import { MobilePage } from "@/components/shell/mobile-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, EmptyState, Note } from "@/components/ui/display";
import { KV, RadioCard } from "@/components/ui/extra";
import { periode, rupiah, sapaan } from "@/lib/format";
import { payInvoice } from "@/store/actions/money";
import { toast } from "@/store/toast";
import { useView } from "@/store/view";

const METHODS = [
  { kind: "qris", title: "QRIS", desc: "Semua e-wallet & m-banking", icon: QrCode },
  { kind: "va", title: "Virtual Account", desc: "BCA, Mandiri, BNI, BRI", icon: Landmark },
  { kind: "ewallet", title: "GoPay / ShopeePay", desc: "Langsung dari aplikasi", icon: CreditCard },
] as const;

export function PayScreen({ invoiceId }: { invoiceId: string }) {
  const v = useView();
  const [kind, setKind] = useState<PayKind>("qris");
  const [sheet, setSheet] = useState(false);
  const [result, setResult] = useState<{ receiptId: string; method: string } | "expired" | null>(null);
  const inv = v.invoices.find((i) => i.id === invoiceId);
  const player = inv && v.player(inv.playerId);

  if (!inv || !player || !v.kids.some((k) => k.id === player.id)) {
    return <MobilePage title="Bayar iuran" back="/ortu/pembayaran"><Card><EmptyState title="Tagihan tidak ditemukan"><ButtonLink href="/ortu/pembayaran">Lihat pembayaran</ButtonLink></EmptyState></Card></MobilePage>;
  }
  if (inv.status === "paid") {
    const receipt = result && result !== "expired" ? result.receiptId : v.paymentHistory.find((h) => h.playerId === inv.playerId && h.date === inv.paidAt)?.id;
    return (
      <MobilePage title="Pembayaran berhasil" sub={player.name}>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-brand text-ink-inv"><Check size={40} strokeWidth={2.5} aria-hidden /></span>
          <div><p className="t-stat">{rupiah(inv.amount)}</p><p className="t-small text-ink-2">{v.pkg(inv.packageId)?.name} · {inv.method}</p></div>
          <p className="t-body max-w-72 text-ink-2">Kuitansi sudah dikirim ke WhatsApp {sapaan(v.demoUsers.parent.name)}.</p>
          <div className="flex w-full flex-col gap-2">{receipt && <ButtonLink block href={`/ortu/kuitansi/${receipt}`}>Lihat kuitansi</ButtonLink>}<ButtonLink block variant="secondary" href="/ortu">Ke beranda</ButtonLink></div>
        </div>
      </MobilePage>
    );
  }
  if (result === "expired") {
    return (
      <MobilePage title="Pembayaran kedaluwarsa" sub={player.name} back="/ortu/pembayaran">
        <Card><EmptyState icon={Clock} title="Waktu bayar habis" desc="Tagihan belum dibayar dan tidak ada dana yang terpotong."><Button onClick={() => { setResult(null); setSheet(true); }}>Bayar ulang</Button><Button variant="secondary" onClick={() => setResult(null)}>Ganti metode</Button></EmptyState></Card>
      </MobilePage>
    );
  }
  return (
    <MobilePage title="Bayar iuran" sub={player.name} back="/ortu/pembayaran" footer={<Button block onClick={() => setSheet(true)}>Bayar {rupiah(inv.amount)}</Button>}>
      <Card className="flex shrink-0 flex-col gap-2.5 p-4">
        <h2 className="t-h3">{v.pkg(inv.packageId)?.name} · {periode(inv.period)}</h2>
        <KV label="Iuran">{rupiah(inv.amount)}</KV>
        <KV label="Biaya layanan">Rp0</KV>
        <div className="border-t border-line pt-2.5"><KV label="Total"><span className="t-h2">{rupiah(inv.amount)}</span></KV></div>
      </Card>
      <h2 className="t-h3">Metode pembayaran</h2>
      {METHODS.map((m) => <RadioCard key={m.kind} name="metode" dot className="shrink-0 rounded-card" checked={kind === m.kind} onChange={() => setKind(m.kind)} title={m.title} desc={m.desc} icon={m.icon} />)}
      <Note icon={ShieldCheck}>Pembayaran diproses Midtrans. Kuitansi otomatis dikirim ke WhatsApp.</Note>
      {sheet && (
        <MidtransSheet kind={kind} amount={inv.amount} orderId={inv.id} onClose={() => setSheet(false)}
          onPaid={(method) => { const receiptId = payInvoice(inv.id, method); setSheet(false); if (receiptId) { setResult({ receiptId, method }); toast("Pembayaran berhasil"); } }}
          onExpired={() => { setSheet(false); setResult("expired"); toast("Pembayaran kedaluwarsa", { tone: "warning" }); }} />
      )}
    </MobilePage>
  );
}
