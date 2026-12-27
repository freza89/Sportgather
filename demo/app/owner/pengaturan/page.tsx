"use client";
import { Building2, Landmark, MapPin, ShieldCheck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { OtpDialog, sendOtp } from "@/components/demo/otp-dialog";
import { BankFields, bankErrors, type BankForm } from "@/components/features/bank-fields";
import { clubChange, clubErrors, clubForm, ClubProfileForm, ClubProfileView } from "@/components/features/club-profile";
import { LocationDialog } from "@/components/features/location-dialog";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState, Note } from "@/components/ui/display";
import { IconBox, MoreMenu } from "@/components/ui/extra";
import { Input } from "@/components/ui/form";
import { Tabs } from "@/components/ui/nav";
import { Dialog } from "@/components/ui/overlay";
import { samarkanRekening } from "@/lib/format";
import { LeaveGuard } from "@/components/features/leave-guard";
import { useServerAction } from "@/lib/use-server-action";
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

type Tab = "profil" | "rekening" | "lokasi";

function PengaturanPage({ initial }: { initial: Tab }) {
  const v = useView();
  const { club } = v;
  const [tab, setTab] = useState<Tab>(initial);
  const [f, setF] = useState(() => clubForm(club));
  const [edit, setEdit] = useState(false);
  const [bank, setBank] = useState(false);
  const { loading, run } = useServerAction();
  const dirty = edit && JSON.stringify(f) !== JSON.stringify(clubForm(club));
  const err = clubErrors(f, v.today);
  const acc = club.bankAccount;
  const changing = v.pendingApprovals.some((a) => a.type === "bank_change");

  return (
    <>
      <PageHeader title="Pengaturan klub" sub="Profil, rekening penerimaan, dan lokasi latihan">
        {tab === "profil" && (edit
          ? <><Button variant="secondary" disabled={loading} onClick={() => { setF(clubForm(club)); setEdit(false); }}>Batal</Button><Button loading={loading} disabled={!dirty || Object.values(err).some(Boolean)} onClick={() => run(() => { const change = clubChange(f); updateClub(change); setF(clubForm({ ...club, ...change })); setEdit(false); toast("Profil klub disimpan"); })}>Simpan perubahan</Button></>
          : <Button onClick={() => { setF(clubForm(club)); setEdit(true); }}>Edit profil</Button>)}
      </PageHeader>
      <Tabs label="Pengaturan klub" value={tab} onChange={setTab} tabs={[{ value: "profil", label: "Profil klub" }, { value: "rekening", label: "Rekening penerimaan" }, { value: "lokasi", label: "Lokasi latihan" }]} />
      {tab === "profil" && (edit ? <ClubProfileForm club={club} f={f} setF={setF} err={err} /> : <ClubProfileView club={club} />)}
      {tab === "lokasi" && <div className="max-w-[720px]"><LocationsCard v={v} /></div>}
      {tab === "rekening" && (
        <div className="grid grid-cols-2 items-start gap-6">
          <Card className="flex flex-col gap-3.5">
            <div className="flex items-center justify-between"><h2 className="t-h3">Rekening penerimaan</h2>{acc.status !== "none" && <Badge tone="success">Terverifikasi</Badge>}</div>
            {acc.status === "none" ? (
              <EmptyState icon={Landmark} title="Belum ada rekening" desc="Tambahkan rekening agar orang tua bisa mentransfer iuran."><Button onClick={() => setBank(true)}>Tambah rekening</Button></EmptyState>
            ) : (
              <>
                <div className="flex items-center gap-3 rounded-control bg-canvas p-4">
                  <Building2 size={22} strokeWidth={1.75} aria-hidden />
                  <span><span className="t-h3 block">{acc.bank} {samarkanRekening(acc.last4)}</span><span className="t-caption text-ink-2">a.n. {acc.holder} · terverifikasi</span></span>
                </div>
                <Input label="Bank" value={acc.bank} readOnly />
                <Input label="Nomor rekening" value={`••••••${acc.last4}`} readOnly />
                <Input label="Nama pemilik" value={acc.holder} readOnly />
                <Note tone="warning" icon={ShieldCheck}>{changing ? "Pengajuan ganti rekening menunggu keputusan di halaman Persetujuan. Orang tua tetap melihat rekening ini sampai disetujui." : "Orang tua mentransfer iuran langsung ke rekening ini. Menggantinya butuh persetujuan owner dan OTP."}</Note>
                <Button variant="secondary" className="self-start" onClick={() => setBank(true)}>Ajukan ganti rekening</Button>
              </>
            )}
          </Card>
          <LocationsCard v={v} />
        </div>
      )}
      {bank && <BankDialog v={v} onClose={() => setBank(false)} />}
      <LeaveGuard dirty={dirty} />
    </>
  );
}

function WithTab() {
  const tab = useSearchParams().get("tab");
  const initial: Tab = tab === "rekening" || tab === "lokasi" ? tab : "profil";
  return <PengaturanPage key={initial} initial={initial} />;
}

export default function Page() {
  return <Suspense><WithTab /></Suspense>;
}
