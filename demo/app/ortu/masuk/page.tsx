"use client";
import { ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { sendOtp } from "@/components/demo/otp-dialog";
import { Button } from "@/components/ui/button";
import { Logo, Note } from "@/components/ui/display";
import { OtpInput } from "@/components/ui/extra";
import { Input } from "@/components/ui/form";
import { DEMO_OTP } from "@/lib/constants";
import { samarkanWa } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { formatWa, waError } from "@/lib/validasi";
import { toast } from "@/store/toast";
import { useView } from "@/store/view";

const MAX_TRIES = 5;

export default function MasukPage() {
  const v = useView();
  const router = useRouter();
  const [phone, setPhone] = useState("0812-2233-4455");
  const [touched, setTouched] = useState(false);
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [tries, setTries] = useState(0);
  const [wrong, setWrong] = useState(false);
  const [wait, setWait] = useState(0);
  const { loading, run } = useServerAction();
  const guardian = v.guardians.find((g) => g.phone === formatWa(phone));
  const error = waError(phone) ?? (guardian?.id === v.demoUsers.parent.guardianId ? undefined : "Nomor belum terdaftar. Demo memakai 0812-2233-4455");
  const left = MAX_TRIES - tries;

  useEffect(() => {
    if (!wait) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const request = () => {
    setTouched(true);
    if (error) return;
    void run(() => {
      sendOtp(formatWa(phone), v.demoUsers.parent.name, DEMO_OTP, `masuk ke ${v.club.name}`);
      setSent(true);
      setCode("");
      setTries(0);
      setWrong(false);
      setWait(45);
      toast("Kode OTP ada di kotak WhatsApp simulasi");
    });
  };
  const verify = () => run(() => {
    if (code === DEMO_OTP) return router.push("/ortu");
    setTries(tries + 1);
    setWrong(true);
  });

  return (
    <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-surface p-6 max-md:pb-24">
      <div className="mb-8"><Logo /></div>
      {!sent ? (
        <>
          <h1 className="t-display">Masuk</h1>
          <p className="t-body text-ink-2">Masukkan nomor WhatsApp yang terdaftar di klub.</p>
          <Input label="Nomor WhatsApp" inputMode="tel" autoComplete="tel" value={phone} error={touched ? error : undefined} onBlur={() => setTouched(true)} onChange={(e) => setPhone(e.target.value)} />
          <Button block loading={loading} onClick={request}>Kirim kode OTP</Button>
        </>
      ) : (
        <>
          <h1 className="t-display">Masukkan kode OTP</h1>
          <p className="t-body text-ink-2">Kode 6 digit dikirim ke WhatsApp {samarkanWa(formatWa(phone))}. Berlaku 5 menit.</p>
          <OtpInput autoFocus value={code} error={wrong} onChange={(c) => { setCode(c); setWrong(false); }} />
          {wrong && <p role="alert" className="t-small text-danger">{left > 0 ? `Kode salah. Sisa ${left} percobaan.` : "Terlalu banyak percobaan. Minta kode baru."}</p>}
          <p className="t-small text-ink-2">Belum terima kode? {wait > 0 ? <span>Kirim ulang (0:{String(wait).padStart(2, "0")})</span> : <button type="button" className="t-medium min-h-6 text-brand-dark underline" onClick={request}>Kirim ulang</button>}</p>
          <Button block loading={loading} disabled={code.length < 6 || left <= 0} onClick={verify}>Masuk</Button>
          <Button variant="ghost" onClick={() => setSent(false)}>Ganti nomor</Button>
        </>
      )}
      <div className="mt-auto"><Note icon={ShieldCheck}>Tanpa password. Satu nomor WhatsApp untuk semua anak Anda.</Note></div>
    </main>
  );
}
