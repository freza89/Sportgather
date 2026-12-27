"use client";
import { ArrowLeftRight, Download } from "lucide-react";
import { useState } from "react";
import { WithdrawButton } from "./withdraw-button";
import { Button, IconButton } from "@/components/ui/button";
import { Badge, Card, EmptyState, Note } from "@/components/ui/display";
import { KV } from "@/components/ui/extra";
import { Drawer } from "@/components/ui/overlay";
import { Table } from "@/components/ui/table";
import { PAYOUT_BADGE } from "@/lib/badges";
import { MIDTRANS_FEE_RATE, PLATFORM_FEE, WITHDRAW_FEE } from "@/lib/constants";
import { downloadCsv } from "@/lib/csv";
import { rupiah, samarkanRekening, tanggalPanjang, tanggalSaja } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { toast } from "@/store/toast";
import type { Payout } from "@/store/types";
import { releasePayout } from "@/store/actions/money";
import type { View } from "@/store/view";

const HEAD = ["Tanggal cair", "Skema", "Transaksi", "Bruto", "Biaya Midtrans", "Fee platform", "Biaya pencairan", "Diterima klub", "Status"];
const toRow = (p: Payout) => [tanggalSaja(p.date), p.scheme === "split" ? "Split" : "Iris", p.tx, p.gross, p.midtransFee, p.platformFee, p.withdrawFee ?? 0, p.net, PAYOUT_BADGE[p.status][1]];

export function PayoutTab({ v }: { v: View }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const { loading, run } = useServerAction();
  const next = v.waitingPayout;
  const history = v.payouts.filter((p) => p.tx > 0);
  const bank = v.club.bankAccount;
  const open = v.payouts.find((p) => p.id === openId);
  // Transaksi yang dibayar saat demo dirinci per pemain; sisanya dari data awal digabung.
  const txs = v.payoutTx.filter((t) => t.payoutId === openId);
  const restGross = open ? open.gross - txs.reduce((n, t) => n + t.gross, 0) : 0;

  const download = (rows: Payout[], name: string) => {
    downloadCsv(name, HEAD, rows.map(toRow));
    toast("Laporan penyaluran diunduh");
  };

  return (
    <>
      <Note>Penyaluran berjalan otomatis. Midtrans mengirim bagian klub ke rekening tujuan pada tanggal cair, tanpa perlu menekan apa pun. Butuh lebih cepat? Pakai Cairkan sekarang, dengan biaya {rupiah(WITHDRAW_FEE)} per pencairan. Keduanya butuh rekening tujuan yang terverifikasi.</Note>
      <div className="grid grid-cols-3 gap-5">
        <Card tone="navy" className="flex flex-col items-start gap-2">
          <p className="t-caption-bold text-navy-muted">Menunggu penyaluran</p>
          <p className="t-stat">{rupiah(next?.net ?? 0)}</p>
          <p className="t-small text-navy-muted">{next ? `${next.status === "held" ? "Jadwal semula" : "Cair"} ${tanggalPanjang(next.date)} · ${next.tx} transaksi` : "Belum ada pembayaran online"}</p>
          {next && <Badge tone={PAYOUT_BADGE[next.status][0]}>{PAYOUT_BADGE[next.status][1]}</Badge>}
          {next?.status === "scheduled" && next.tx > 0 && <div className="mt-1 flex flex-wrap gap-2"><WithdrawButton v={v} /><Button variant="secondary" loading={loading} onClick={() => run(() => { releasePayout(); toast(`${rupiah(next.net)} masuk ke rekening ${bank.bank}`); })}>Simulasikan tanggal cair</Button></div>}
        </Card>
        <Card className="flex flex-col gap-2">
          <p className="t-caption-bold flex items-center gap-2 text-ink-2">Skema penyaluran <Badge tone="success">Utama</Badge></p>
          <p className="t-h3">Midtrans Transaction Split</p>
          <p className="t-small text-ink-2">Bagian klub dibagi langsung oleh Midtrans per transaksi. Cadangan: Midtrans Iris.</p>
        </Card>
        <Card className="flex flex-col gap-2">
          <p className="t-caption-bold flex items-center gap-2 text-ink-2">
            Rekening tujuan {bank.status !== "none" && <Badge tone={bank.status === "verified" ? "success" : "warning"}>{bank.status === "verified" ? "Terverifikasi" : "Menunggu verifikasi"}</Badge>}
          </p>
          <p className="t-h3">{bank.status === "none" ? "Belum diisi" : `${bank.bank} ${samarkanRekening(bank.last4)}`}</p>
          <p className="t-small text-ink-2">{bank.status === "none" ? "Tambahkan di Pengaturan klub." : `a.n. ${bank.holder}`}</p>
        </Card>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="t-h2">Riwayat penyaluran</h2>
        <Button variant="secondary" disabled={!history.length} onClick={() => download(history, `penyaluran-${v.period}.csv`)}>Unduh laporan</Button>
      </div>
      <Table
        caption="Riwayat penyaluran"
        rows={history}
        rowKey={(p) => p.id}
        onRowClick={(p) => setOpenId(p.id)}
        empty={<EmptyState icon={ArrowLeftRight} title="Belum ada pembayaran online" desc="Penyaluran muncul setelah orang tua membayar lewat aplikasi." />}
        columns={[
          { key: "d", header: "Tanggal cair", cell: (p) => <button type="button" className="text-left hover:underline" onClick={() => setOpenId(p.id)}>{tanggalSaja(p.date)}<span className="t-caption block text-ink-2">{p.withdrawFee ? "Dicairkan owner" : p.scheme === "split" ? "Split" : "Iris"}</span></button> },
          { key: "t", header: "Transaksi", align: "right", cell: (p) => p.tx },
          { key: "g", header: "Bruto", align: "right", cell: (p) => rupiah(p.gross) },
          { key: "m", header: "Biaya Midtrans", align: "right", cell: (p) => rupiah(p.midtransFee) },
          { key: "f", header: "Fee platform", align: "right", cell: (p) => rupiah(p.platformFee) },
          { key: "n", header: "Diterima klub", align: "right", cell: (p) => <span className="t-medium">{rupiah(p.net)}</span> },
          { key: "s", header: "Status", cell: (p) => <Badge tone={PAYOUT_BADGE[p.status][0]}>{PAYOUT_BADGE[p.status][1]}</Badge> },
          { key: "b", header: "Bukti", width: 72, cell: (p) => <IconButton label={`Unduh bukti ${tanggalSaja(p.date)}`} className="-ml-2.5 text-ink-2 hover:bg-line" onClick={(e) => { e.stopPropagation(); download([p], `penyaluran-${p.date}.csv`); }}><Download size={18} strokeWidth={1.75} aria-hidden /></IconButton> },
        ]}
      />
      <p className="t-caption text-ink-2">Angka biaya di layar ini contoh; tarif mengikuti kontrak Midtrans. Pembayaran tunai tidak masuk penyaluran.</p>

      <Drawer open={!!open} onOpenChange={(o) => !o && setOpenId(null)} title="Rincian transaksi" desc={open && `Cair ${tanggalPanjang(open.date)} · ${open.tx} transaksi`}>
        {open && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2.5 rounded-control bg-canvas p-4">
              <KV label="Bruto">{rupiah(open.gross)}</KV>
              <KV label="Biaya Midtrans">-{rupiah(open.midtransFee)}</KV>
              <KV label="Fee platform">-{rupiah(open.platformFee)}</KV>
              {open.withdrawFee && <KV label="Biaya pencairan">-{rupiah(open.withdrawFee)}</KV>}
              <div className="border-t border-line pt-2.5"><KV label="Diterima klub"><span className="t-h3">{rupiah(open.net)}</span></KV></div>
            </div>
            <ul className="flex flex-col">
              {txs.map((t) => {
                const fee = Math.round(t.gross * MIDTRANS_FEE_RATE) + PLATFORM_FEE;
                return (
                  <li key={t.playerId + t.gross} className="flex justify-between gap-3 border-b border-line py-3">
                    <span><span className="t-medium block">{v.player(t.playerId)?.name}</span><span className="t-caption text-ink-2">{t.method} · bruto {rupiah(t.gross)} · potongan {rupiah(fee)}</span></span>
                    <span className="t-medium">{rupiah(t.gross - fee)}</span>
                  </li>
                );
              })}
              {open.tx - txs.length > 0 && (
                <li className="flex justify-between gap-3 py-3">
                  <span><span className="t-medium block">{open.tx - txs.length} transaksi sebelumnya</span><span className="t-caption text-ink-2">QRIS, Virtual Account, e-wallet</span></span>
                  <span className="t-medium">{rupiah(restGross)}</span>
                </li>
              )}
            </ul>
          </div>
        )}
      </Drawer>
    </>
  );
}
