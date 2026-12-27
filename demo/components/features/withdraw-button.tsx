"use client";
import { useState } from "react";
import { OtpDialog, sendOtp } from "@/components/demo/otp-dialog";
import { Button } from "@/components/ui/button";
import { Note } from "@/components/ui/display";
import { KV } from "@/components/ui/extra";
import { Dialog } from "@/components/ui/overlay";
import { WITHDRAW_FEE } from "@/lib/constants";
import { rupiah, samarkanRekening, tanggalPendek } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { withdrawNow } from "@/store/actions/money";
import { toast } from "@/store/toast";
import type { View } from "@/store/view";

/** Pencairan sebelum jadwal: periksa jumlah, konfirmasi OTP, dana masuk rekening. */
export function WithdrawButton({ v }: { v: View }) {
  const [step, setStep] = useState<"review" | "otp" | null>(null);
  const { loading, run } = useServerAction();
  const next = v.waitingPayout;
  const bank = v.club.bankAccount;
  const owner = v.staffer(v.demoUsers.owner);
  const net = next?.net ?? 0;
  const receive = net - WITHDRAW_FEE;
  const ready = next?.status === "scheduled" && receive > 0 && bank.status === "verified";
  const purpose = `mencairkan ${rupiah(receive)}`;
  return (
    <>
      <Button disabled={!ready} onClick={() => setStep("review")}>Cairkan sekarang</Button>
      {next && (
        <Dialog open={step === "review"} onOpenChange={(o) => !o && setStep(null)} title="Cairkan dana sekarang" desc={`Dana ini akan cair otomatis tanpa biaya tambahan pada ${tanggalPendek(next.date)}.`}
          footer={<><Button variant="secondary" onClick={() => setStep(null)}>Batal</Button><Button loading={loading} onClick={() => run(() => { if (!owner) return; sendOtp(owner.phone, owner.name, "274936", purpose); setStep("otp"); })}>Lanjut ke OTP</Button></>}>
          <div className="flex flex-col gap-3">
            <KV label="Dana siap cair">{rupiah(net)} · {next.tx} transaksi</KV>
            <KV label="Biaya pencairan">-{rupiah(WITHDRAW_FEE)}</KV>
            <KV label="Rekening tujuan">{bank.bank} {samarkanRekening(bank.last4)}</KV>
            <div className="border-t border-line pt-3"><KV label="Masuk ke rekening"><span className="t-h2">{rupiah(receive)}</span></KV></div>
            <Note>Biaya pencairan adalah angka contoh. Pencairan tidak bisa dibatalkan setelah OTP dimasukkan.</Note>
          </div>
        </Dialog>
      )}
      <OtpDialog open={step === "otp"} onOpenChange={(o) => !o && setStep(null)} phone={owner?.phone ?? ""} purpose={purpose} onVerified={() => { withdrawNow(); toast(`${rupiah(receive)} masuk ke rekening ${bank.bank}`); }} />
    </>
  );
}
