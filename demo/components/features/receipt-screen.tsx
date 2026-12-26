"use client";
import { Download } from "lucide-react";
import { MobilePage } from "@/components/shell/mobile-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge, Card, EmptyState, Logo } from "@/components/ui/display";
import { KV } from "@/components/ui/extra";
import { rupiah, tanggal } from "@/lib/format";
import { printSheet } from "@/store/print";
import { useView } from "@/store/view";

export function ReceiptScreen({ id }: { id: string }) {
  const v = useView();
  const h = v.paymentHistory.find((x) => x.id === id);
  const p = h && v.player(h.playerId);
  if (!h || !p) return <MobilePage title="Kuitansi" back="/ortu/pembayaran"><Card><EmptyState title="Kuitansi tidak ditemukan"><ButtonLink href="/ortu/pembayaran">Lihat pembayaran</ButtonLink></EmptyState></Card></MobilePage>;
  const number = `KW-${h.date.replaceAll("-", "")}-${h.id.replace(/\D/g, "").padStart(3, "0")}`;
  const rows: [string, string][] = [
    ["Nomor", number], ["Tanggal bayar", tanggal(h.date)], ["Diterima dari", v.guardian(p)?.name ?? ""], ["Untuk pemain", p.name], ["Pembayaran", h.label], ["Metode", h.method],
  ];
  return (
    <MobilePage title="Kuitansi" sub={number} back="/ortu/pembayaran" footer={<Button block onClick={() => printSheet({ title: "Kuitansi pembayaran", sub: number, headers: ["Keterangan", ""], rows: [...rows, ["Total", rupiah(h.amount)]] })}><Download size={18} strokeWidth={1.75} aria-hidden /> Unduh PDF</Button>}>
      <Card className="flex flex-col gap-4">
        <div className="flex items-center justify-between"><Logo /><Badge tone="success">Lunas</Badge></div>
        <div><p className="t-caption text-ink-2">{v.club.name}</p><p className="t-stat">{rupiah(h.amount)}</p></div>
        <div className="flex flex-col gap-2.5 border-t border-dashed border-ink-3 pt-4">{rows.map(([k, val]) => <KV key={k} label={k}>{val}</KV>)}</div>
        <p className="t-caption text-ink-2">Kuitansi demo, bukan bukti pembayaran resmi.</p>
      </Card>
    </MobilePage>
  );
}
