"use client";
import { Check, MapPin, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { OtpDialog, sendOtp } from "@/components/demo/otp-dialog";
import { BankFields, bankErrors, type BankForm } from "@/components/features/bank-fields";
import { LocationDialog, type NewLocation } from "@/components/features/location-dialog";
import { Button, IconButton } from "@/components/ui/button";
import { Card, Logo, Note, Skeleton } from "@/components/ui/display";
import { Dropzone, IconBox, Stepper } from "@/components/ui/extra";
import { Input, Select } from "@/components/ui/form";
import { useServerAction } from "@/lib/use-server-action";
import { formatWa, wajib, waError } from "@/lib/validasi";
import { useDemo, useHydrated } from "@/store";
import { registerClub } from "@/store/actions/club";
import { toast } from "@/store/toast";

interface Draft { step: number; name: string; sport: string; city: string; phone: string; logo?: string; locations: NewLocation[]; bank: BankForm }
const KEY = "daftar-klub";
const INITIAL: Draft = {
  step: 0, name: "Belajar Basket Akademi", sport: "Basket", city: "Bandung", phone: "0812-3456-7890",
  locations: [{ name: "GOR Pajajaran", address: "Jl. Pajajaran, Bandung", courts: 2 }],
  bank: { bank: "BCA", number: "", holder: "" },
};
/** Klub lain yang sudah terdaftar, untuk contoh peringatan nama ganda. */
const REGISTERED = [{ name: "sky academy", city: "bandung" }];
const POINTS = ["KU dihitung otomatis dari tanggal kompetisi", "Iuran ditagih otomatis dan masuk langsung ke rekening klub", "Orang tua melihat progres anak secara transparan"];

function Form() {
  const router = useRouter();
  const saved = useDemo((s) => s.drafts[KEY]) as Draft | undefined;
  const d = saved ?? INITIAL;
  const set = (change: Partial<Draft>) => useDemo.getState().setDraft(KEY, { ...d, ...change });
  const [blurred, setBlurred] = useState<string[]>([]);
  const [logoError, setLogoError] = useState<string>();
  const [adding, setAdding] = useState(false);
  const [otp, setOtp] = useState(false);
  const [skip, setSkip] = useState(false);
  const { loading, run } = useServerAction();
  const blur = (k: string) => () => setBlurred((b) => [...b, k]);
  const err = { name: wajib(d.name, "Nama klub"), city: wajib(d.city, "Kota"), phone: waError(d.phone) };
  const show = (k: keyof typeof err) => (blurred.includes(k) ? err[k] : undefined);
  const twin = REGISTERED.some((c) => c.name === d.name.trim().toLowerCase() && c.city === d.city.trim().toLowerCase());
  const bankErr = bankErrors(d.bank, d.name);
  const next = (step: number) => run(() => set({ step }));
  const askOtp = (skipBank: boolean) => {
    setSkip(skipBank);
    void run(() => {
      sendOtp(d.phone, "Rizky Ramadhan", "615824", "mendaftarkan klub");
      setOtp(true);
    });
  };
  const logo = (f: File) => {
    const bad = !/\.(png|jpe?g)$/i.test(f.name) ? "Gunakan file PNG atau JPG" : f.size > 2 * 1024 * 1024 ? "Ukuran file melebihi 2 MB" : undefined;
    setLogoError(bad);
    if (!bad) set({ logo: f.name });
  };

  return (
    <Card className="flex w-full max-w-[560px] flex-col gap-5 p-6 md:p-10">
      <Stepper steps={["Profil klub", "Lokasi latihan", "Rekening"]} current={d.step} />
      {d.step === 0 && (
        <>
          <h1 className="t-h1">Daftarkan klub Anda</h1>
          <p className="t-body text-ink-2">Setup kurang dari 10 menit. Data lain bisa dilengkapi setelah klub aktif.</p>
          <Input label="Nama klub / akademi" value={d.name} error={show("name")} onBlur={blur("name")} onChange={(e) => set({ name: e.target.value })} />
          {twin && <Note tone="warning">Sudah ada klub bernama sama di {d.city}. Anda tetap bisa melanjutkan bila ini klub yang berbeda.</Note>}
          <Select label="Olahraga" value={d.sport} onChange={(e) => set({ sport: e.target.value })}><option>Basket</option></Select>
          <Input label="Kota" value={d.city} error={show("city")} onBlur={blur("city")} onChange={(e) => set({ city: e.target.value })} />
          <Input label="Nomor WhatsApp owner" inputMode="tel" value={d.phone} error={show("phone")} onBlur={() => { blur("phone")(); set({ phone: formatWa(d.phone) }); }} onChange={(e) => set({ phone: e.target.value })} />
          <Dropzone title="Unggah logo klub" hint="PNG/JPG, maks. 2 MB" accept=".png,.jpg,.jpeg" fileName={d.logo} onFile={logo} error={logoError} />
          <Button block loading={loading} disabled={Object.values(err).some(Boolean)} onClick={() => next(1)}>Lanjut ke lokasi latihan</Button>
          <p className="t-small text-center text-ink-2">Sudah punya akun? <Link href="/owner" className="t-medium inline-flex min-h-6 items-center text-brand-dark hover:underline">Masuk</Link></p>
        </>
      )}
      {d.step === 1 && (
        <>
          <h1 className="t-h1">Di mana klub berlatih?</h1>
          <p className="t-body text-ink-2">Jumlah lapangan dipakai untuk mendeteksi jadwal bentrok.</p>
          {d.locations.map((l) => (
            <div key={l.name} className="flex items-center gap-3 rounded-control bg-canvas p-3">
              <IconBox icon={MapPin} />
              <span className="min-w-0 flex-1"><span className="t-medium block">{l.name}</span><span className="t-caption text-ink-2">{l.address} · {l.courts} lapangan</span></span>
              <IconButton label={`Hapus ${l.name}`} className="text-ink-2 hover:bg-line" onClick={() => set({ locations: d.locations.filter((x) => x !== l) })}><X size={18} strokeWidth={1.75} aria-hidden /></IconButton>
            </div>
          ))}
          {d.locations.length === 0 && <p className="t-small text-ink-2">Tambahkan minimal satu lokasi untuk melanjutkan.</p>}
          <Button variant="secondary" onClick={() => setAdding(true)}>Tambah lokasi</Button>
          <div className="flex gap-3"><Button variant="secondary" onClick={() => set({ step: 0 })}>Kembali</Button><Button className="flex-1" loading={loading} disabled={!d.locations.length} onClick={() => next(2)}>Lanjut ke rekening</Button></div>
        </>
      )}
      {d.step === 2 && (
        <>
          <h1 className="t-h1">Rekening penerimaan</h1>
          <p className="t-body text-ink-2">Orang tua mentransfer iuran langsung ke rekening ini.</p>
          <BankFields value={d.bank} onChange={(bank) => set({ bank })} errors={{ number: d.bank.number ? bankErr.number : undefined, holder: d.bank.holder ? bankErr.holder : undefined }} />
          <Note>Bila dilewati, orang tua hanya bisa membayar tunai sampai rekening diisi.</Note>
          <Button block loading={loading && !skip} disabled={Object.values(bankErr).some(Boolean) || loading} onClick={() => askOtp(false)}>Selesai & verifikasi</Button>
          <div className="flex justify-between"><Button variant="secondary" onClick={() => set({ step: 1 })}>Kembali</Button><Button variant="ghost" disabled={loading} onClick={() => askOtp(true)}>Lewati dulu</Button></div>
        </>
      )}
      {adding && <LocationDialog onClose={() => setAdding(false)} onSave={(l) => set({ locations: [...d.locations, l] })} />}
      <OtpDialog open={otp} onOpenChange={setOtp} phone={d.phone} purpose="mendaftarkan klub" onVerified={() => {
        registerClub({ name: d.name.trim(), city: d.city.trim(), locations: d.locations, bank: skip ? null : d.bank });
        useDemo.getState().setDraft(KEY, undefined);
        useDemo.getState().setRole("owner");
        toast("Klub berhasil didaftarkan");
        router.push("/owner");
      }} />
    </Card>
  );
}

export default function DaftarKlubPage() {
  const hydrated = useHydrated();
  return (
    <div className="flex min-h-dvh max-lg:flex-col">
      <aside className="flex flex-col justify-between gap-10 bg-navy-900 p-8 text-ink-inv lg:w-[560px] lg:p-14">
        <Logo variant="dark" />
        <div className="flex flex-col gap-7">
          <p className="t-caption-bold text-brand uppercase">Untuk owner klub</p>
          <p className="t-hero">Bangun calon juara dengan data, bukan asumsi</p>
          <ul className="flex flex-col gap-6">
            {POINTS.map((p) => <li key={p} className="t-body flex items-center gap-3 text-navy-muted"><span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-ink-inv"><Check size={14} strokeWidth={2.5} aria-hidden /></span>{p}</li>)}
          </ul>
        </div>
        <p className="t-caption text-navy-muted">© 2026 SportGather</p>
      </aside>
      <div className="grid flex-1 place-items-center p-4 pb-24 md:p-8">{hydrated ? <Form /> : <Skeleton className="h-[700px] w-full max-w-[560px]" />}</div>
    </div>
  );
}
