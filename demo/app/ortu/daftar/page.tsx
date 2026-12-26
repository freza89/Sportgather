"use client";
import { CheckCircle2, Layers, QrCode } from "lucide-react";
import { useState } from "react";
import { dobError } from "@/components/features/player-dialogs";
import { MobilePage } from "@/components/shell/mobile-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, Note } from "@/components/ui/display";
import { Checkbox, Dropzone, KV } from "@/components/ui/extra";
import { Input, Select } from "@/components/ui/form";
import { cn } from "@/lib/cn";
import { inisial } from "@/lib/format";
import { kuFor, kuLabel } from "@/lib/ku";
import { useServerAction } from "@/lib/use-server-action";
import { wajib } from "@/lib/validasi";
import { useDemo } from "@/store";
import { submitRegistration, updateConsent } from "@/store/actions/people";
import { toast } from "@/store/toast";
import { useView } from "@/store/view";

const KEY = "daftar-anak";
const INITIAL = { step: 1, name: "", dob: "", sex: "", school: "", medical: "", docs: {} as Record<string, string> };
const DOCS = ["Akta kelahiran", "Kartu keluarga", "Pas foto"];

export default function DaftarAnak() {
  const v = useView();
  const d = (v.drafts[KEY] as typeof INITIAL | undefined) ?? INITIAL;
  const set = (c: Partial<typeof INITIAL>) => useDemo.getState().setDraft(KEY, { ...d, ...c });
  const [touched, setTouched] = useState(false);
  const [agree, setAgree] = useState(false);
  const [photo, setPhoto] = useState(false);
  const [bad, setBad] = useState<Record<string, string | undefined>>({});
  const [sent, setSent] = useState<string | null>(null);
  const { loading, run } = useServerAction();
  const err = { name: wajib(d.name, "Nama lengkap"), dob: dobError(d.dob, v.today), sex: d.sex ? undefined : "Pilih jenis kelamin", school: wajib(d.school, "Sekolah") };
  const show = (k: keyof typeof err) => (touched ? err[k] : undefined);
  const g = v.guardians.find((x) => x.id === v.demoUsers.parent.guardianId);
  const go = (step: number) => run(() => { set({ step }); setTouched(false); });

  if (sent) return <MobilePage title="Pendaftaran terkirim" sub={v.club.name}><Card><EmptyState icon={CheckCircle2} title={`${sent} sudah didaftarkan`} desc="Admin memeriksa dokumen, biasanya dalam 1 hari kerja. Kabar berikutnya dikirim lewat WhatsApp."><ButtonLink href="/ortu">Ke beranda</ButtonLink><Button variant="secondary" onClick={() => setSent(null)}>Daftarkan anak lain</Button></EmptyState></Card></MobilePage>;
  const file = (doc: string) => (f: File) => { const e = !/\.(png|jpe?g|pdf)$/i.test(f.name) ? "Gunakan JPG, PNG, atau PDF" : f.size > 5 * 1024 * 1024 ? "Ukuran file melebihi 5 MB" : undefined; setBad({ ...bad, [doc]: e }); if (!e) set({ docs: { ...d.docs, [doc]: f.name } }); };
  const submit = () => run(() => {
    submitRegistration({ child: d.name.trim(), dob: d.dob, sex: d.sex as "M" | "F", school: d.school.trim(), medical: d.medical.trim() || "Tidak ada" });
    if (photo) updateConsent({ photoConsent: true });
    setSent(d.name.trim());
    useDemo.getState().setDraft(KEY, undefined);
    toast("Pendaftaran terkirim");
  });
  const footer = d.step === 1 ? <Button block loading={loading} onClick={() => go(2)}>Lanjut ke data anak</Button>
    : d.step === 2 ? <Button block loading={loading} onClick={() => { setTouched(true); if (!Object.values(err).some(Boolean)) void go(3); }}>Lanjut ke unggah dokumen</Button>
    : <Button block loading={loading} disabled={!agree || DOCS.some((x) => !d.docs[x])} onClick={submit}>Kirim pendaftaran</Button>;

  return (
    <MobilePage title="Daftarkan anak" sub={`${v.club.name} · langkah ${d.step} dari 3`} back="/ortu" footer={<div className="flex gap-2">{d.step > 1 && <Button variant="secondary" onClick={() => set({ step: d.step - 1 })}>Kembali</Button>}<div className="flex-1">{footer}</div></div>}>
      <div className="flex shrink-0 items-center gap-3 rounded-card bg-brand-tint p-3.5"><Avatar initials={inisial(v.club.name)} size={36} /><span className="flex-1"><span className="t-medium block">{v.club.name}</span><span className="t-caption text-ink-2">Dibuka lewat link undangan klub</span></span><QrCode size={20} strokeWidth={1.75} className="text-brand-dark" aria-hidden /></div>
      <div className="grid shrink-0 grid-cols-3 gap-1.5" role="img" aria-label={`Langkah ${d.step} dari 3`}>{[1, 2, 3].map((n) => <span key={n} className={cn("h-1 rounded-full", n <= d.step ? "bg-brand" : "bg-line")} />)}</div>
      {d.step === 1 && <><h2 className="t-h3">Data orang tua</h2><Card className="flex shrink-0 flex-col gap-2.5 p-4"><KV label="Nama">{g?.name}</KV><KV label="WhatsApp">{g?.phone}</KV></Card><Note>Data ini diambil dari akun Anda. Satu nomor WhatsApp dipakai untuk semua anak.</Note></>}
      {d.step === 2 && (
        <>
          <h2 className="t-h3">Data anak</h2>
          <Input label="Nama lengkap anak" value={d.name} error={show("name")} onChange={(e) => set({ name: e.target.value })} />
          <Input label="Tanggal lahir" type="date" max={v.today} value={d.dob} error={show("dob")} onChange={(e) => set({ dob: e.target.value })} />
          <Select label="Jenis kelamin" value={d.sex} error={show("sex")} onChange={(e) => set({ sex: e.target.value })}><option value="">Pilih</option><option value="M">Laki-laki</option><option value="F">Perempuan</option></Select>
          <Input label="Sekolah" value={d.school} error={show("school")} onChange={(e) => set({ school: e.target.value })} />
          <Input label="Riwayat medis / alergi (opsional)" value={d.medical} onChange={(e) => set({ medical: e.target.value })} />
          <Card className="flex shrink-0 items-center gap-2.5 p-3"><Layers size={18} strokeWidth={1.75} className="text-brand-dark" aria-hidden /><span className="t-small flex-1 text-ink-2">Perkiraan kelompok umur</span>{err.dob ? <span className="t-caption text-ink-2">Isi tanggal lahir</span> : <Badge tone="green">{kuLabel(kuFor(d.dob, v.acuan, v.kuRule))}</Badge>}</Card>
        </>
      )}
      {d.step === 3 && (
        <>
          <h2 className="t-h3">Unggah dokumen</h2>
          {DOCS.map((x) => <Dropzone key={x} title={x} hint="Foto atau PDF, maks. 5 MB" accept="image/*,.pdf" fileName={d.docs[x]} error={bad[x]} onFile={file(x)} />)}
          <Button variant="ghost" className="shrink-0" onClick={() => set({ docs: Object.fromEntries(DOCS.map((x) => [x, `contoh-${x.toLowerCase().replaceAll(" ", "-")}.jpg`])) })}>Pakai dokumen contoh</Button>
          <Note>Demo: hanya nama file yang dicatat. Dokumen tidak diunggah ke mana pun.</Note>
          <Checkbox label="Saya setuju data anak diproses klub sesuai kebijakan privasi" checked={agree} onChange={setAgree} />
          <Checkbox label="Klub boleh memakai foto anak di media sosial (opsional)" checked={photo} onChange={setPhoto} />
        </>
      )}
    </MobilePage>
  );
}
