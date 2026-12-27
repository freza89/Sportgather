"use client";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/display";
import { Input } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { balance, type LedgerRow } from "@/lib/finance";
import { rupiah, samarkanRekening, tanggalSaja } from "@/lib/format";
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
  const bank = v.club.bankAccount;
  const waiting = v.proofs.reduce((n, i) => n + i.amount, 0);
  return (
    <Card tone="navy" className="flex items-center gap-10 p-6">
      <div className="flex flex-1 flex-col gap-1.5">
        <p className="t-caption-bold text-navy-muted">Saldo klub per {tanggalSaja(v.today)}</p>
        <p className="t-hero">{money(balance(v, rows))}</p>
        <p className="t-small text-navy-muted">Saldo awal {rupiah(v.openingBalance.amount)} + uang masuk - uang keluar</p>
      </div>
      <dl className="flex gap-10">
        <div><dt className="t-caption text-navy-muted">Rekening penerimaan</dt><dd className="t-h2">{bank.status === "none" ? "Belum diisi" : `${bank.bank} ${samarkanRekening(bank.last4)}`}</dd><dd className="t-caption text-navy-muted">Iuran masuk langsung ke sini</dd></div>
        <div><dt className="t-caption text-navy-muted">Bukti transfer perlu dicek</dt><dd className="t-h2">{rupiah(waiting)}</dd><dd className="t-caption text-navy-muted">{v.proofs.length ? `${v.proofs.length} pembayaran, belum masuk saldo` : "Semua sudah dicek"}</dd></div>
      </dl>
      <div className="flex flex-col gap-2">
        {v.proofs.length > 0 && <ButtonLink href="/admin/iuran?status=proof">Cek bukti transfer</ButtonLink>}
        <Button variant="secondary" onClick={() => setOpen(true)}>Atur saldo awal</Button>
      </div>
      {open && <OpeningDialog v={v} onClose={() => setOpen(false)} />}
    </Card>
  );
}
