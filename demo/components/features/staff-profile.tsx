"use client";
import { Calendar, FileText, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PhotoPicker } from "@/components/features/photo-picker";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, Note } from "@/components/ui/display";
import { Dropzone, IconBox, KV } from "@/components/ui/extra";
import { Input } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { STAFF_ROLE, STAFF_STATUS, type BadgeDef } from "@/lib/badges";
import { mingguDari, selisihHari, tanggalPendek, tanggalSaja } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { formatWa, wajib, waError } from "@/lib/validasi";
import { actor } from "@/store";
import { saveStaffProfile } from "@/store/actions/club";
import { toast } from "@/store/toast";
import type { Staff, StaffProfile } from "@/store/types";
import { byTime, sessionTitle, useView, type View } from "@/store/view";

const LABEL: Record<keyof StaffProfile, string> = {
  dob: "Tanggal lahir", address: "Alamat", email: "Email", joinedAt: "Bergabung sejak", emergencyName: "Nama kontak darurat", emergencyPhone: "Nomor kontak darurat",
  specialty: "Keahlian", license: "Lisensi", licenseUntil: "Lisensi berlaku sampai", licenseFile: "Berkas lisensi",
};
const COACH_ONLY: (keyof StaffProfile)[] = ["specialty", "license", "licenseUntil", "licenseFile"];
const fieldsOf = (u: Staff) => (Object.keys(LABEL) as (keyof StaffProfile)[]).filter((k) => u.role === "coach" || !COACH_ONLY.includes(k));
/** Isian profil yang masih kosong, untuk penanda di daftar staf dan halaman profil. */
export const missingProfile = (u: Staff) => fieldsOf(u).filter((k) => !u.profile?.[k]).map((k) => LABEL[k].toLowerCase());

export function licenseBadge(until: string, today: string): BadgeDef {
  const left = selisihHari(today, until);
  return left < 0 ? ["danger", "Kedaluwarsa"] : left <= 60 ? ["warning", `Habis ${left} hari lagi`] : ["success", "Berlaku"];
}

export function EditDialog({ u, v, self, onClose }: { u: Staff; v: View; /** Pelatih mengubah profilnya sendiri. */ self?: boolean; onClose: () => void }) {
  const [photo, setPhoto] = useState(u.photo);
  const [f, setF] = useState<Record<keyof StaffProfile | "name" | "phone", string>>({
    name: u.name, phone: u.phone, dob: "", address: "", email: "", joinedAt: "", emergencyName: "", emergencyPhone: "", specialty: "", license: "", licenseUntil: "", licenseFile: "", ...u.profile,
  });
  const [touched, setTouched] = useState(false);
  const { loading, run } = useServerAction();
  const phone = formatWa(f.phone);
  const err: Partial<Record<keyof typeof f, string>> = {
    name: wajib(f.name, "Nama"),
    phone: waError(f.phone) ?? (v.staff.some((x) => x.id !== u.id && x.phone === phone) ? "Nomor ini sudah dipakai staf lain" : undefined),
    email: f.email && !/^\S+@\S+\.\S+$/.test(f.email) ? "Format email belum benar" : undefined,
    dob: f.dob > v.today ? "Tanggal tidak boleh di masa depan" : undefined,
    emergencyPhone: f.emergencyPhone ? waError(f.emergencyPhone) : undefined,
  };
  const input = (k: keyof typeof f, label: string, type = "text") => <Input label={label} type={type} value={f[k]} error={touched ? err[k] : undefined} onChange={(e) => setF({ ...f, [k]: e.target.value })} />;
  const save = () => {
    setTouched(true);
    if (Object.values(err).some(Boolean)) return;
    void run(() => {
      const profile = Object.fromEntries(fieldsOf(u).map((k) => [k, f[k].trim()]).filter(([, x]) => x)) as StaffProfile;
      if (profile.emergencyPhone) profile.emergencyPhone = formatWa(profile.emergencyPhone);
      saveStaffProfile(u.id, { name: f.name.trim(), phone, profile, photo });
      toast("Profil disimpan");
      onClose();
    });
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Edit profil" desc="Hanya nama dan nomor WhatsApp yang wajib." footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} onClick={save}>Simpan</Button></>}>
      <div className="flex flex-col gap-4">
        <PhotoPicker initials={u.initials} value={photo} onChange={setPhoto} />
        {input("name", "Nama")}
        {input("phone", "Nomor WhatsApp", "tel")}
        {input("email", LABEL.email, "email")}
        {self ? input("dob", LABEL.dob, "date") : <div className="grid grid-cols-2 gap-3">{input("dob", LABEL.dob, "date")}{input("joinedAt", LABEL.joinedAt, "date")}</div>}
        {input("address", LABEL.address)}
        {input("emergencyName", LABEL.emergencyName)}
        {input("emergencyPhone", LABEL.emergencyPhone, "tel")}
        {u.role === "coach" && input("specialty", LABEL.specialty)}
      </div>
    </Dialog>
  );
}

const MAX_MB = 5;

export function LicenseDialog({ u, onClose }: { u: Staff; onClose: () => void }) {
  const [f, setF] = useState({ license: u.profile?.license ?? "", licenseUntil: u.profile?.licenseUntil ?? "", licenseFile: u.profile?.licenseFile ?? "" });
  const [touched, setTouched] = useState(false);
  const [fileError, setFileError] = useState<string>();
  const { loading, run } = useServerAction();
  const err = { license: wajib(f.license, "Jenis lisensi"), file: fileError ?? wajib(f.licenseFile, "Berkas lisensi") };
  const pick = (file: File) => {
    const ok = file.type.startsWith("image/") || file.type === "application/pdf";
    const error = !ok ? "Pakai foto atau PDF" : file.size > MAX_MB * 1024 * 1024 ? `Ukuran file maksimal ${MAX_MB} MB` : undefined;
    setFileError(error);
    if (!error) setF({ ...f, licenseFile: file.name });
  };
  const save = () => {
    setTouched(true);
    if (err.license || err.file) return;
    void run(() => {
      saveStaffProfile(u.id, { name: u.name, phone: u.phone, profile: { ...u.profile, license: f.license.trim(), licenseUntil: f.licenseUntil || undefined, licenseFile: f.licenseFile } });
      toast("Lisensi disimpan");
      onClose();
    });
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Unggah lisensi" desc={u.name} footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} onClick={save}>Simpan lisensi</Button></>}>
      <div className="flex flex-col gap-4">
        <Dropzone title="Unggah berkas lisensi" hint={`Foto atau PDF, maks. ${MAX_MB} MB`} accept="image/*,.pdf" fileName={f.licenseFile} onFile={pick} error={fileError ?? (touched ? err.file : undefined)} />
        <Button variant="ghost" className="self-start" onClick={() => { setF({ ...f, licenseFile: "contoh-lisensi.pdf" }); setFileError(undefined); }}>Pakai berkas contoh</Button>
        <Input label="Jenis lisensi" value={f.license} error={touched ? err.license : undefined} onChange={(e) => setF({ ...f, license: e.target.value })} />
        <Input label="Berlaku sampai (opsional)" type="date" value={f.licenseUntil} onChange={(e) => setF({ ...f, licenseUntil: e.target.value })} />
        <Note>Demo: hanya nama berkas yang dicatat. Berkas tidak diunggah ke mana pun.</Note>
      </div>
    </Dialog>
  );
}

export function StaffProfileScreen({ id }: { id: string }) {
  const v = useView();
  const [edit, setEdit] = useState(false);
  const [license, setLicense] = useState<"upload" | "view" | null>(null);
  // Admin hanya mengelola pelatih; staf lain dikelola owner.
  const list = v.role === "admin" ? { href: "/admin/pelatih", label: "Ke daftar pelatih" } : { href: "/owner/staf", label: "Ke daftar staf" };
  const found = v.staffer(id);
  const u = v.role === "admin" && found?.role !== "coach" ? undefined : found;
  if (!u) return <><PageHeader title="Profil staf" /><Card><EmptyState title="Staf tidak ditemukan" desc="Data mungkin sudah diatur ulang."><ButtonLink href={list.href}>{list.label}</ButtonLink></EmptyState></Card></>;
  const p = u.profile ?? {};
  const coach = u.role === "coach";
  const teams = v.teams.filter((t) => t.coachId === u.id);
  const ids = new Set(teams.map((t) => t.id));
  const week = mingguDari(v.today);
  const sessions = v.sessions.filter((x) => x.teamId && ids.has(x.teamId) && week.includes(x.date) && x.status !== "cancelled" && x.type !== "holiday").toSorted(byTime);
  const missing = missingProfile(u);
  const date = (d?: string) => (d ? tanggalSaja(d) : "–");
  const lic = p.license && p.licenseUntil ? licenseBadge(p.licenseUntil, v.today) : null;
  return (
    <>
      <PageHeader title={v.role === "admin" ? "Profil pelatih" : "Profil staf"} sub={`${STAFF_ROLE[u.role][1]} di ${v.club.name}`}>
        <ButtonLink variant="secondary" href={list.href}>{list.label}</ButtonLink>
        <Button onClick={() => setEdit(true)}>Edit profil</Button>
      </PageHeader>
      {missing.length > 0 && <Note tone="warning">Profil belum lengkap: {missing.join(", ")}.</Note>}
      <Card className="flex items-center gap-5">
        <Avatar initials={u.initials} photo={u.photo} size={72} />
        <div className="flex min-w-0 flex-1 flex-col gap-2"><h2 className="t-h1">{u.name}</h2><div className="flex flex-wrap gap-2"><Badge tone={STAFF_ROLE[u.role][0]}>{STAFF_ROLE[u.role][1]}</Badge><Badge tone={STAFF_STATUS[u.status][0]}>{STAFF_STATUS[u.status][1]}</Badge></div></div>
        {coach && (
          <dl className="flex gap-12 pr-4">
            {[["Tim", teams.length], ["Pemain", teams.reduce((n, t) => n + v.members(t.id).length, 0)], ["Sesi minggu ini", sessions.length]].map(([k, n]) => <div key={k}><dt className="t-caption text-ink-2">{k}</dt><dd className="t-h2">{n}</dd></div>)}
          </dl>
        )}
      </Card>
      <div className={coach ? "grid grid-cols-3 items-start gap-5" : "grid grid-cols-2 items-start gap-5"}>
        <Card className="flex flex-col gap-3">
          <h2 className="t-h3">Data pribadi</h2>
          <KV label={LABEL.dob}>{date(p.dob)}</KV>
          <KV label={LABEL.address}>{p.address ?? "–"}</KV>
          <KV label={LABEL.joinedAt}>{date(p.joinedAt)}</KV>
        </Card>
        <Card className="flex flex-col gap-3">
          <h2 className="t-h3">Kontak</h2>
          <KV label="WhatsApp">{u.phone}</KV>
          <KV label={LABEL.email}><span className="break-all">{p.email ?? "–"}</span></KV>
          <KV label="Kontak darurat">{p.emergencyName ?? "–"}{p.emergencyPhone && <span className="t-caption block text-ink-2">{p.emergencyPhone}</span>}</KV>
        </Card>
        {coach && (
          <Card className="flex flex-col gap-3">
            <h2 className="t-h3">Keahlian & lisensi</h2>
            <KV label={LABEL.specialty}>{p.specialty ?? "–"}</KV>
            <KV label={LABEL.license}>{p.license ?? "–"}</KV>
            <KV label="Berlaku sampai">{date(p.licenseUntil)}</KV>
            {lic && <span className="self-end"><Badge tone={lic[0]}>{lic[1]}</Badge></span>}
            {p.licenseFile && <div className="flex items-center gap-3 rounded-control bg-canvas px-3 py-2"><IconBox icon={FileText} tone="plain" /><span className="t-small min-w-0 flex-1 truncate">{p.licenseFile}</span><Button variant="ghost" onClick={() => { v.addAudit({ actor: actor().name, action: "Lihat dokumen", target: `Lisensi · ${u.name}` }); setLicense("view"); }}>Lihat</Button></div>}
            <Button variant="secondary" onClick={() => setLicense("upload")}>{p.licenseFile ? "Perbarui lisensi" : "Unggah lisensi"}</Button>
          </Card>
        )}
      </div>
      {coach && (
        <div className="grid grid-cols-2 items-start gap-5">
          <Card className="flex flex-col gap-3">
            <h2 className="t-h3">Tim yang dilatih</h2>
            {!teams.length && <EmptyState icon={Users} title="Belum ada tim" />}
            {teams.map((t) => <div key={t.id} className="flex items-center gap-3 rounded-control bg-canvas px-3 py-2.5"><span className="min-w-0 flex-1"><Link href={`/admin/tim/${t.id}`} className="t-medium flex min-h-6 items-center hover:underline">{t.name}</Link><span className="t-caption text-ink-2">{t.slots.join(" & ")} · {v.location(t.locationId)?.name}</span></span><span className="t-small text-ink-2">{v.members(t.id).length} pemain</span></div>)}
          </Card>
          <Card className="flex flex-col gap-3">
            <h2 className="t-h3">Jadwal mengajar minggu ini</h2>
            {!sessions.length && <EmptyState icon={Calendar} title="Tidak ada sesi minggu ini" />}
            {sessions.map((x) => <div key={x.id} className="flex items-center gap-3 rounded-control bg-canvas px-3 py-2.5"><span className="min-w-0 flex-1"><span className="t-medium block">{x.type === "match" ? sessionTitle(v, x) : v.team(x.teamId)?.name}</span><span className="t-caption text-ink-2">{v.location(x.locationId)?.name}</span></span><span className="t-small text-right text-ink-2">{tanggalPendek(x.date)}<span className="block">{x.start}–{x.end}</span></span></div>)}
          </Card>
        </div>
      )}
      {license === "upload" && <LicenseDialog u={u} onClose={() => setLicense(null)} />}
      <Dialog open={license === "view"} onOpenChange={(o) => !o && setLicense(null)} title={p.license ?? "Lisensi"} desc={`${u.name} · ${p.licenseFile}`}>
        <div className="flex h-72 flex-col items-center justify-center gap-3 rounded-control bg-canvas text-ink-2"><FileText size={40} strokeWidth={1.25} aria-hidden /><p className="t-small">Gambar contoh, bukan dokumen asli</p></div>
      </Dialog>
      {edit && <EditDialog u={u} v={v} onClose={() => setEdit(false)} />}
    </>
  );
}
