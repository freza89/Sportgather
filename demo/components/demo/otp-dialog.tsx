"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Note } from "@/components/ui/display";
import { OtpInput } from "@/components/ui/extra";
import { Dialog } from "@/components/ui/overlay";
import { samarkanWa } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { useDemo } from "@/store";

/** Kirim kode OTP ke kotak WhatsApp simulasi. Dipanggil saat dialog dibuka. */
export function sendOtp(to: string, toName: string, code: string, purpose: string) {
  useDemo.getState().pushWa({ to, toName, kind: "otp", text: `${code} adalah kode OTP untuk ${purpose}. Berlaku 5 menit. Jangan berikan ke siapa pun.` });
}

/** OTP untuk aksi sensitif. Demo menerima 6 digit apa saja. */
export function OtpDialog({ open, onOpenChange, phone, purpose, onVerified }: { open: boolean; onOpenChange: (o: boolean) => void; phone: string; purpose: string; onVerified: () => void }) {
  const [code, setCode] = useState("");
  const { loading, run } = useServerAction();
  const change = (o: boolean) => {
    if (!o) setCode("");
    onOpenChange(o);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={change}
      title="Masukkan kode OTP"
      desc={`Kode 6 digit untuk ${purpose} dikirim ke WhatsApp ${samarkanWa(phone)}.`}
      footer={
        <>
          <Button variant="secondary" onClick={() => change(false)}>Batal</Button>
          <Button loading={loading} disabled={code.length < 6} onClick={() => run(() => { onVerified(); change(false); })}>Verifikasi</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <OtpInput autoFocus value={code} onChange={setCode} />
        <Note>Demo: 6 digit apa saja diterima. Kodenya juga ada di kotak WhatsApp simulasi.</Note>
      </div>
    </Dialog>
  );
}
