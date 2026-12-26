"use client";
import { Building2, Landmark, MapPin, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { OtpDialog, sendOtp } from "@/components/demo/otp-dialog";
import { BankFields, bankErrors, type BankForm } from "@/components/features/bank-fields";
import { LocationDialog } from "@/components/features/location-dialog";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, Note } from "@/components/ui/display";
import { IconBox, MoreMenu } from "@/components/ui/extra";
import { Input } from "@/components/ui/form";
import { Tabs } from "@/components/ui/nav";
import { Dialog } from "@/components/ui/overlay";
import { inisial, samarkanRekening } from "@/lib/format";
import { LeaveGuard } from "@/components/features/leave-guard";
import { useServerAction } from "@/lib/use-server-action";
import { wajib } from "@/lib/validasi";
import { addLocation, removeLocation, requestBankChange, toggleLocation, updateClub } from "@/store/actions/club";
import { toast } from "@/store/toast";
import { useView, type View } from "@/store/view";

function LocationsCard({ v }: { v: View }) {
  const [adding, setAdding] = useState(false);
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between"><h2 className="t-h3">Lokasi latihan</h2><Button variant="ghost" onClick={() => setAdding(true)}>Tambah lokasi</Button></div>
      {v.club.locations.length === 0 && <EmptyState icon={MapPin} title="Belum ada lokasi" desc="Tambahkan tempat latihan sebelum membuat jadwal." />}
      {v.club.locations.map((l) => {
        const teams = v.teams.filter((t) => t.locationId === l.id).length;
        const used = teams > 0 || v.sessions.some((x) => x.locationId === l.id);
        return (
          <div key={l.id} className="flex items-center gap-3 rounded-control bg-canvas p-3">
            <IconBox icon={MapPin} />
            <span className="min-w-0 flex-1"><span className="t-medium block">{l.name}</span><span className="t-caption text-ink-2">{l.address} · {l.courts} lapangan · {teams} tim</span></span>
            {l.inactive && <Badge>Nonaktif</Badge>}
            <MoreMenu label={`Aksi untuk ${l.name}`} items={[
              { label: l.inactive ? "Aktifkan lagi" : "Nonaktifkan", onSelect: () => { toggleLocation(l.id); toast(l.inactive ? "Lokasi aktif lagi" : "Lokasi dinonaktifkan. Jadwal yang sudah ada tetap berjalan"); } },
              { label: used ? "Hapus (dipakai jadwal)" : "Hapus", danger: true, disabled: used, onSelect: () => { removeLocation(l.id); toast("Lokasi dihapus", { tone: "info" }); } },
            ]} />
          </div>
        );
      })}
      {adding && <LocationDialog onClose={() => setAdding(false)} onSave={(l) => { addLocation(l); toast("Lokasi ditambahkan"); }} />}
    </Card>
  );
}

function BankDialog({ v, onClose }: { v: View; onClose: () => void }) {
  const [f, setF] = useState<BankForm>({ bank: "Mandiri", number: "", holder: v.club.name });
  const [touched, setTouched] = useState(false);
  const [otp, setOtp] = useState(false);
  const { loading, run } = useServerAction();
  const err = bankErrors(f, v.club.name);
  const owner = v.staffer(v.demoUsers.owner);
  const submit = () => {
    setTouched(true);
    if (Object.values(err).some(Boolean) || !owner) return;
    void run(() => { sendOtp(owner.phone, owner.name, "350718", "mengajukan ganti rekening"); setOtp(true); });
  };
  return (
    <>
      <Dialog open={!otp} onOpenChange={(o) => !o && !otp && onClose()} title="Ajukan ganti rekening" desc="Demo: isi angka apa saja, jangan rekening asli." footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} onClick={submit}>Lanjut ke OTP</Button></>}>
        <div className="flex flex-col gap-4"><BankFields value={f} onChange={setF} errors={touched ? err : {}} /></div>
      </Dialog>
      <OtpDialog open={otp} onOpenChange={(o) => !o && onClose()} phone={owner?.phone ?? ""} purpose="mengajukan ganti rekening" onVerified={() => { requestBankChange(f, `${owner?.name} (Owner)`); toast("Pengajuan terkirim ke halaman Persetujuan"); }} />
    </>
  );
}

export default function PengaturanPage() {
  const v = useView();
  const { club } = v;
  const [tab, setTab] = useState<"profil" | "rekening" | "lokasi">("rekening");
  const [f, setF] = useState({ name: club.name, city: club.city, founded: String(club.founded) });
  const [bank, setBank] = useState(false);
  const { loading, run } = useServerAction();
  const dirty = f.name !== club.name || f.city !== club.city || f.founded !== String(club.founded);
  const err = { name: wajib(f.name, "Nama klub"), city: wajib(f.city, "Kota"), founded: /^(19|20)\d{2}$/.test(f.founded) && Number(f.founded) <= Number(v.today.slice(0, 4)) ? undefined : "Isi tahun yang benar" };
  const acc = club.bankAccount;

  return (
    <>
      <PageHeader title="Pengaturan klub" sub="Profil, rekening penerimaan, dan lokasi latihan">
        <Button loading={loading} disabled={!dirty || Object.values(err).some(Boolean)} onClick={() => run(() => { updateClub({ name: f.name.trim(), city: f.city.trim(), founded: Number(f.founded) }); setF({ ...f, name: f.name.trim(), city: f.city.trim() }); toast("Perubahan disimpan"); })}>Simpan perubahan</Button>
      </PageHeader>
      <Tabs label="Pengaturan klub" value={tab} onChange={setTab} tabs={[{ value: "profil", label: "Profil klub" }, { value: "rekening", label: "Rekening penerimaan" }, { value: "lokasi", label: "Lokasi latihan" }]} />
      {tab === "profil" && (
        <Card className="flex max-w-[552px] flex-col gap-4">
          <h2 className="t-h3">Profil klub</h2>
          <Input label="Nama klub / akademi" value={f.name} error={err.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <Input label="Olahraga" value={club.sport} disabled />
          <Input label="Kota" value={f.city} error={err.city} onChange={(e) => setF({ ...f, city: e.target.value })} />
          <Input label="Tahun berdiri" inputMode="numeric" value={f.founded} error={err.founded} onChange={(e) => setF({ ...f, founded: e.target.value })} />
        </Card>
      )}
      {tab === "lokasi" && <div className="max-w-[720px]"><LocationsCard v={v} /></div>}
      {tab === "rekening" && (
        <div className="grid grid-cols-2 items-start gap-6">
          <Card className="flex flex-col gap-3.5">
            <div className="flex items-center justify-between"><h2 className="t-h3">Rekening penerimaan</h2>{acc.status !== "none" && <Badge tone={acc.status === "verified" ? "success" : "warning"}>{acc.status === "verified" ? "Terverifikasi" : "Menunggu verifikasi"}</Badge>}</div>
            {acc.status === "none" ? (
              <EmptyState icon={Landmark} title="Belum ada rekening" desc="Tambahkan rekening agar iuran online bisa disalurkan."><Button onClick={() => setBank(true)}>Tambah rekening</Button></EmptyState>
            ) : (
              <>
                <div className="flex items-center gap-3 rounded-control bg-canvas p-4">
                  <Building2 size={22} strokeWidth={1.75} aria-hidden />
                  <span><span className="t-h3 block">{acc.bank} {samarkanRekening(acc.last4)}</span><span className="t-caption text-ink-2">a.n. {acc.holder}{acc.status === "verified" && " · terverifikasi"}</span></span>
                </div>
                <Input label="Bank" value={acc.bank} readOnly />
                <Input label="Nomor rekening" value={`••••••${acc.last4}`} readOnly />
                <Input label="Nama pemilik" value={acc.holder} readOnly />
                <Note tone="warning" icon={ShieldCheck}>Ganti rekening butuh persetujuan owner dan verifikasi ulang. Penyaluran dana ditahan sampai rekening baru terverifikasi.</Note>
                <Button variant="secondary" className="self-start" disabled={acc.status === "pending"} onClick={() => setBank(true)}>{acc.status === "pending" ? "Pengajuan sedang diproses" : "Ajukan ganti rekening"}</Button>
              </>
            )}
          </Card>
          <div className="flex flex-col gap-5">
            <LocationsCard v={v} />
            <Card className="flex flex-col gap-4">
              <h2 className="t-h3">Profil klub</h2>
              <div className="flex items-center gap-3.5"><Avatar initials={inisial(club.name)} size={56} /><span className="min-w-0 flex-1"><span className="t-h3 block">{club.name}</span><span className="t-caption text-ink-2">{club.sport} · {club.city} · berdiri {club.founded}</span></span><Button variant="secondary" onClick={() => setTab("profil")}>Edit profil</Button></div>
            </Card>
          </div>
        </div>
      )}
      {bank && <BankDialog v={v} onClose={() => setBank(false)} />}
      <LeaveGuard dirty={dirty} />
    </>
  );
}
