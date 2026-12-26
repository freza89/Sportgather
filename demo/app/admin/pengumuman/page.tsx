"use client";
import { Megaphone } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState } from "@/components/ui/display";
import { Input, Select, Textarea, Toggle } from "@/components/ui/form";
import { Chip } from "@/components/ui/nav";
import { Dialog } from "@/components/ui/overlay";
import { KU_LIST } from "@/lib/constants";
import { tanggalBulan } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { wajib } from "@/lib/validasi";
import { useDemo } from "@/store";
import { recipients, sendAnnouncement, type Audience } from "@/store/actions/comms";
import { toast } from "@/store/toast";
import { useView } from "@/store/view";

const KEY = "pengumuman";
const INITIAL = { title: "Libur latihan Jumat, 8 Oktober", body: "Ayah/Bunda, latihan semua tim pada Jumat 8 Oktober diliburkan karena GOR dipakai acara sekolah. Jadwal kembali normal Sabtu 9 Oktober." };
const KINDS = [["all", "Semua orang tua"], ["team", "Per tim"], ["ku", "Per KU"], ["overdue", "Tagihan terlambat"]] as const;

export default function PengumumanPage() {
  const v = useView();
  const f = (v.drafts[KEY] as typeof INITIAL | undefined) ?? INITIAL;
  const set = (c: Partial<typeof INITIAL>) => useDemo.getState().setDraft(KEY, { ...f, ...c });
  const [kind, setKind] = useState<(typeof KINDS)[number][0]>("all");
  const [teamId, setTeamId] = useState(v.teams[0]?.id ?? "");
  const [ku, setKu] = useState(12);
  const [wa, setWa] = useState(true);
  const [touched, setTouched] = useState(false);
  const [plan, setPlan] = useState(false);
  const [when, setWhen] = useState("");
  const [busy, setBusy] = useState(false);
  const { loading, run } = useServerAction();
  const audience: Audience = kind === "team" ? { kind, id: teamId } : kind === "ku" ? { kind, ku } : { kind };
  const label = kind === "all" ? "Semua" : kind === "team" ? `Tim ${v.team(teamId)?.name}` : kind === "ku" ? `KU${ku}` : "Tagihan terlambat";
  const to = recipients(v, audience);
  const n = to.length;
  const viaWa = to.filter((g) => g.waOptIn).length;
  const err = { title: wajib(f.title, "Judul"), body: wajib(f.body, "Isi pesan") };
  const bad = !!err.title || !!err.body;
  const send = (scheduledFor?: string) => run(() => {
    sendAnnouncement({ ...f, audience, label, by: "Admin", wa, scheduledFor });
    toast(scheduledFor ? `Pengumuman dijadwalkan ${tanggalBulan(scheduledFor)}` : `Pengumuman terkirim ke ${n} orang tua`);
    set({ title: "", body: "" });
    setTouched(false);
    setPlan(false);
    setBusy(false);
  });
  const later = when > v.today;

  return (
    <>
      <PageHeader title="Pengumuman" sub="Kirim info ke orang tua lewat aplikasi & WhatsApp" />
      <div className="flex items-start gap-6">
        <Card className="flex min-w-0 flex-1 flex-col gap-4 p-6">
          <h2 className="t-h3">Tulis pengumuman</h2>
          <Input label="Judul" maxLength={80} value={f.title} error={touched ? err.title : undefined} onChange={(e) => set({ title: e.target.value })} />
          <Textarea label="Isi pesan" rows={5} value={f.body} error={touched ? err.body : undefined} onChange={(e) => set({ body: e.target.value })} />
          <div>
            <p id="penerima" className="t-caption-bold text-ink-2">Penerima</p>
            <div className="flex flex-wrap gap-x-2" role="group" aria-labelledby="penerima">{KINDS.map(([k, l]) => <Chip key={k} active={kind === k} onClick={() => setKind(k)}>{l}</Chip>)}</div>
          </div>
          {kind === "team" && <Select label="Tim" value={teamId} onChange={(e) => setTeamId(e.target.value)}>{v.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>}
          {kind === "ku" && <Select label="Kelompok umur" value={ku} onChange={(e) => setKu(Number(e.target.value))}>{KU_LIST.map((k) => <option key={k} value={k}>KU{k}</option>)}</Select>}
          <Toggle label={`Kirim juga ke WhatsApp (${viaWa} orang tua)`} desc={viaWa < n ? `${n - viaWa} orang tua mematikan notifikasi WhatsApp` : undefined} checked={wa} onChange={setWa} />
          {n === 0 && <p className="t-small text-ink-2">Belum ada penerima di kelompok ini.</p>}
          <div className="flex justify-end gap-3">
            <Button variant="secondary" disabled={!n || loading} onClick={() => { setTouched(true); if (!bad) setPlan(true); }}>Jadwalkan</Button>
            <Button loading={loading && busy} disabled={!n} onClick={() => { setTouched(true); if (bad) return; setBusy(true); void send(); }}>Kirim sekarang</Button>
          </div>
        </Card>
        <div className="flex w-[420px] shrink-0 flex-col gap-3">
          <h2 className="t-h3">Riwayat</h2>
          {v.announcements.length === 0 && <Card><EmptyState icon={Megaphone} title="Belum ada pengumuman" /></Card>}
          {v.announcements.map((a) => <Card key={a.id} className="flex flex-col gap-1 p-4"><p className="t-medium">{a.title}</p><div className="flex items-center justify-between gap-3"><span className="t-caption text-ink-2">{a.audience} · {tanggalBulan(a.scheduledFor ?? a.date)}</span><Badge tone={a.scheduledFor ? "info" : "green"}>{a.scheduledFor ? "Terjadwal" : `Dibaca ${a.read}/${a.total}`}</Badge></div></Card>)}
        </div>
      </div>
      <Dialog open={plan} onOpenChange={setPlan} title="Jadwalkan pengumuman" desc={`Dikirim ke ${n} orang tua (${label.toLowerCase()}).`} footer={<><Button variant="secondary" onClick={() => setPlan(false)}>Batal</Button><Button loading={loading} disabled={!later} onClick={() => send(when)}>Jadwalkan</Button></>}>
        <Input label="Tanggal kirim" type="date" value={when} error={when && !later ? "Pilih tanggal setelah hari ini" : undefined} onChange={(e) => setWhen(e.target.value)} />
      </Dialog>
    </>
  );
}
