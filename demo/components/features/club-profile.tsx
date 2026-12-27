"use client";
import { ClubLogo } from "./club-logo";
import { PhotoPicker } from "./photo-picker";
import { Card, Note } from "@/components/ui/display";
import { KV } from "@/components/ui/extra";
import { Input, Textarea } from "@/components/ui/form";
import { inisial } from "@/lib/format";
import { formatWa, wajib, waError } from "@/lib/validasi";
import type { Club } from "@/store/types";

const OPTIONAL = [["logo", "logo"], ["about", "deskripsi"], ["address", "alamat"], ["phone", "nomor WhatsApp"], ["email", "email"], ["instagram", "Instagram"], ["website", "website"], ["hours", "jam layanan"]] as const;
/** Isian profil klub yang masih kosong. */
export const missingClubProfile = (club: Club) => OPTIONAL.filter(([k]) => !club[k]).map(([, label]) => label);

export const clubForm = (c: Club) => ({ name: c.name, city: c.city, founded: String(c.founded), logo: c.logo ?? "", about: c.about ?? "", address: c.address ?? "", phone: c.phone ?? "", email: c.email ?? "", instagram: c.instagram ?? "", website: c.website ?? "", hours: c.hours ?? "" });
export type ClubForm = ReturnType<typeof clubForm>;

export const clubErrors = (f: ClubForm, today: string) => ({
  name: wajib(f.name, "Nama klub"),
  city: wajib(f.city, "Kota"),
  founded: /^(19|20)\d{2}$/.test(f.founded) && Number(f.founded) <= Number(today.slice(0, 4)) ? undefined : "Isi tahun yang benar",
  phone: f.phone.trim() ? waError(f.phone) : undefined,
  email: f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim()) ? "Format email belum benar" : undefined,
  instagram: f.instagram.trim() && !/^@?[\w.]+$/.test(f.instagram.trim()) ? "Isi nama akun saja, contoh @klubbasket" : undefined,
  website: f.website.trim() && !/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(f.website.trim()) ? "Alamat website belum benar" : undefined,
});

/** Isian yang sudah dirapikan, siap disimpan. */
export function clubChange(f: ClubForm) {
  const text = (s: string) => s.trim() || undefined;
  const ig = f.instagram.trim().replace(/^@/, "");
  return { name: f.name.trim(), city: f.city.trim(), founded: Number(f.founded), logo: text(f.logo), about: text(f.about), address: text(f.address), phone: f.phone.trim() ? formatWa(f.phone) : undefined, email: text(f.email), instagram: ig ? `@${ig}` : undefined, website: text(f.website), hours: text(f.hours) };
}

export function ClubProfileForm({ club, f, setF, err }: { club: Club; f: ClubForm; setF: (f: ClubForm) => void; err: ReturnType<typeof clubErrors> }) {
  const missing = missingClubProfile(club);
  const on = (k: keyof ClubForm) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  return (
    <>
      {missing.length > 0 && <Note tone="warning">Profil klub belum lengkap: {missing.join(", ")}.</Note>}
      <div className="grid grid-cols-2 items-start gap-6">
        <Card className="flex flex-col gap-4">
          <h2 className="t-h3">Identitas klub</h2>
          <PhotoPicker logo initials={inisial(f.name)} value={f.logo || undefined} onChange={(logo) => setF({ ...f, logo: logo ?? "" })} />
          <Input label="Nama klub / akademi" value={f.name} error={err.name} onChange={on("name")} />
          <Textarea label="Deskripsi singkat" rows={3} maxLength={200} value={f.about} hint={`${f.about.length}/200 karakter`} onChange={on("about")} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Olahraga" value={club.sport} disabled />
            <Input label="Tahun berdiri" inputMode="numeric" value={f.founded} error={err.founded} onChange={on("founded")} />
          </div>
        </Card>
        <Card className="flex flex-col gap-4">
          <h2 className="t-h3">Kontak & alamat</h2>
          <Input label="Alamat sekretariat" value={f.address} onChange={on("address")} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Kota" value={f.city} error={err.city} onChange={on("city")} />
            <Input label="WhatsApp klub" inputMode="tel" value={f.phone} error={err.phone} onChange={on("phone")} />
            <Input label="Email" type="email" value={f.email} error={err.email} onChange={on("email")} />
            <Input label="Instagram" value={f.instagram} error={err.instagram} onChange={on("instagram")} />
          </div>
          <Input label="Website" value={f.website} error={err.website} onChange={on("website")} />
          <Input label="Jam layanan" value={f.hours} placeholder="Contoh: Sen–Sab, 09.00–20.00" onChange={on("hours")} />
          <p className="t-caption text-ink-2">Orang tua melihat profil ini di menu Profil → Tentang klub.</p>
        </Card>
      </div>
    </>
  );
}

/** Tab Profil klub sebelum "Edit profil" diklik; isian kosong tetap terlihat. */
export function ClubProfileView({ club }: { club: Club }) {
  const missing = missingClubProfile(club);
  return (
    <>
      {missing.length > 0 && <Note tone="warning">Profil klub belum lengkap: {missing.join(", ")}.</Note>}
      <Card className="max-w-[720px] p-6"><ClubAbout club={club} showEmpty /></Card>
    </>
  );
}

/** Profil klub versi baca. Orang tua hanya melihat isian yang terisi. */
export function ClubAbout({ club, showEmpty = false }: { club: Club; showEmpty?: boolean }) {
  const rows = [["Alamat", club.address], ["WhatsApp", club.phone], ["Email", club.email], ["Instagram", club.instagram], ["Website", club.website], ["Jam layanan", club.hours]].filter(([, value]) => value || showEmpty);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3.5"><ClubLogo club={club} size={56} /><span><span className="t-h3 block">{club.name}</span><span className="t-caption text-ink-2">{club.sport} · {club.city} · berdiri {club.founded}</span></span></div>
      {club.about && <p className="t-body text-ink-2">{club.about}</p>}
      {rows.map(([label, value]) => <KV key={label} label={label ?? ""}>{value ?? <span className="text-ink-2">Belum diisi</span>}</KV>)}
    </div>
  );
}
