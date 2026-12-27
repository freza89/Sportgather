"use client";
import { useState } from "react";
import { WithdrawButton } from "./withdraw-button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/display";
import { Input } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { balance, type LedgerRow } from "@/lib/finance";
import { rupiah, tanggalPendek, tanggalSaja } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { setOpeningBalance } from "@/store/actions/money";
import { toast } from "@/store/toast";
import type { View } from "@/store/view";

const digits = new Intl.NumberFormat("id-ID");
const money = (n: number) => `${n < 0 ? "-" : ""}${rupiah(Math.abs(n))}`;

function OpeningDialog({ v, onClose }: { v: View; onClose: () => void }) {
  const [amount, setAmount] = useState(v.openingBalance.amount);
  const { loading, run } = useServerAction();
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Atur saldo awal" desc={`Uang klub di rekening dan kas per ${tanggalSaja(v.openingBalance.date)}, sebelum transaksi pertama dicatat.`} footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} onClick={() => run(() => { setOpeningBalance(amount); toast("Saldo awal disimpan"); onClose(); })}>Simpan</Button></>}>
      <Input label="Saldo awal (Rp)" inputMode="numeric" value={digits.format(amount)} onChange={(e) => setAmount(Number(e.target.value.replace(/\D/g, "").slice(0, 12)))} />
    </Dialog>
  );
}

export function BalanceCard({ v, rows }: { v: View; rows: LedgerRow[] }) {
  const [open, setOpen] = useState(false);
  const b = balance(v, rows);
  const next = v.waitingPayout;
  const held = next?.status === "held";
  return (
    <Card tone="navy" className="flex items-center gap-10 p-6">
      <div className="flex flex-1 flex-col gap-1.5">
        <p className="t-caption-bold text-navy-muted">Saldo klub per {tanggalSaja(v.today)}</p>
        <p className="t-hero">{money(b.total)}</p>
        <p className="t-small text-navy-muted">Saldo awal {rupiah(v.openingBalance.amount)} + uang masuk - uang keluar</p>
      </div>
      <dl className="flex gap-10">
        <div><dt className="t-caption text-navy-muted">Di rekening & kas</dt><dd className="t-h2">{money(b.available)}</dd><dd className="t-caption text-navy-muted">Bisa dipakai sekarang</dd></div>
        <div><dt className="t-caption text-navy-muted">{held ? "Dana tertahan" : "Menunggu cair ke rekening"}</dt><dd className="t-h2">{rupiah(b.waiting)}</dd><dd className="t-caption text-navy-muted">{next?.tx ? `${held ? "Jadwal semula" : "Cair"} ${tanggalPendek(next.date)} · ${next.tx} transaksi` : "Belum ada pembayaran baru"}</dd></div>
      </dl>
      <div className="flex flex-col gap-2">
        <WithdrawButton v={v} />
        <Button variant="secondary" onClick={() => setOpen(true)}>Atur saldo awal</Button>
      </div>
      {open && <OpeningDialog v={v} onClose={() => setOpen(false)} />}
    </Card>
  );
}
