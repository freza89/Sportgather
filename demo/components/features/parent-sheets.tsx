"use client";
import { useState } from "react";
import { PhotoPicker } from "./photo-picker";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/form";
import { Sheet } from "@/components/ui/overlay";
import { inisial, tanggalSaja } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { wajib } from "@/lib/validasi";
import { messageAdmin, updateChild, updateParent } from "@/store/actions/people";
import { toast } from "@/store/toast";
import type { Guardian, Player } from "@/store/types";

export function ParentDataSheet({ guardian, onClose }: { guardian: Guardian; onClose: () => void }) {
  const [f, setF] = useState({ photo: guardian.photo, name: guardian.name, email: guardian.email ?? "", address: guardian.address ?? "" });
  const { loading, run } = useServerAction();
  const err = { name: wajib(f.name, "Nama"), email: f.email && !/^\S+@\S+\.\S+$/.test(f.email) ? "Format email belum benar" : undefined };
  const save = () => run(() => { updateParent({ photo: f.photo, name: f.name.trim(), email: f.email.trim() || undefined, address: f.address.trim() || undefined }); toast("Profil disimpan"); onClose(); });
  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title="Edit profil saya">
      <div className="flex flex-col gap-4">
        <PhotoPicker initials={inisial(f.name)} value={f.photo} onChange={(photo) => setF({ ...f, photo })} />
        <Input label="Nama" value={f.name} error={err.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <Input label="Nomor WhatsApp" value={guardian.phone} readOnly hint="Dipakai untuk masuk. Hubungi admin untuk menggantinya." />
        <Input label="Email (opsional)" type="email" value={f.email} error={err.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <Input label="Alamat (opsional)" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} />
        <Button block loading={loading} disabled={!!err.name || !!err.email} onClick={() => void save()}>Simpan</Button>
      </div>
    </Sheet>
  );
}

export function ChildEditSheet({ player, onClose }: { player: Player; onClose: () => void }) {
  const [f, setF] = useState({ photo: player.photo, school: player.school, medical: player.medical ?? "" });
  const { loading, run } = useServerAction();
  const school = wajib(f.school, "Sekolah");
  const save = () => run(() => { updateChild(player, { photo: f.photo, school: f.school.trim(), medical: f.medical.trim() || null }); toast("Profil anak disimpan"); onClose(); });
  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title="Edit profil anak">
      <div className="flex flex-col gap-4">
        <PhotoPicker initials={player.initials} value={f.photo} onChange={(photo) => setF({ ...f, photo })} />
        <Input label="Nama" value={player.name} readOnly />
        <Input label="Tanggal lahir" value={tanggalSaja(player.dob)} readOnly hint="Nama dan tanggal lahir sesuai akta. Hubungi admin bila ada yang salah." />
        <Input label="Sekolah" value={f.school} error={school} onChange={(e) => setF({ ...f, school: e.target.value })} />
        <Textarea label="Riwayat medis (opsional)" rows={2} value={f.medical} onChange={(e) => setF({ ...f, medical: e.target.value })} />
        <Button block loading={loading} disabled={!!school} onClick={() => void save()}>Simpan</Button>
      </div>
    </Sheet>
  );
}

const FAQ = [
  ["Bagaimana cara membayar iuran?", "Transfer ke rekening klub, lalu kirim bukti transfer dari halaman Bayar. Tagihan lunas setelah admin mengeceknya."],
  ["Anak tidak bisa ikut latihan?", "Buka Jadwal, lalu pilih Izin atau Sakit. Pelatih langsung menerima kabarnya."],
  ["Kapan rapor terbit?", "Setelah pelatih selesai menilai. Anda mendapat notifikasi saat rapor tersedia."],
];

export function HelpSheet({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState("");
  const { loading, run } = useServerAction();
  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title="Bantuan">
      <div className="flex flex-col gap-4">
        {FAQ.map(([q, a]) => <div key={q}><p className="t-medium">{q}</p><p className="t-small text-ink-2">{a}</p></div>)}
        <Textarea label="Pesan ke admin klub" rows={3} value={text} onChange={(e) => setText(e.target.value)} />
        <Button block loading={loading} disabled={!text.trim()} onClick={() => run(() => { messageAdmin(text.trim()); toast("Pesan terkirim ke admin"); onClose(); })}>Kirim pesan</Button>
      </div>
    </Sheet>
  );
}
