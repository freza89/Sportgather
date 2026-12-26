"use client";
import { Layers, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, Note } from "@/components/ui/display";
import { KV } from "@/components/ui/extra";
import { Input, Select } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { KU_LIST } from "@/lib/constants";
import { persen, tanggalSaja } from "@/lib/format";
import { attendanceRate } from "@/lib/stats";
import { useServerAction } from "@/lib/use-server-action";
import { wajib } from "@/lib/validasi";
import { createTeam } from "@/store/actions/people";
import { toast } from "@/store/toast";
import { useView } from "@/store/view";

const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function TeamDialog({ ku, onClose }: { ku?: number; onClose: () => void }) {
  const v = useView();
  const coaches = v.staff.filter((u) => u.role === "coach" && u.status !== "inactive");
  const locations = v.club.locations.filter((l) => !l.inactive);
  const [f, setF] = useState({ name: ku ? `KU${ku} Development` : "", ku: String(ku ?? 12), level: "Development", coachId: coaches[0]?.id ?? "", quota: "18", locationId: locations[0]?.id ?? "", day: "Sel", time: "16:00" });
  const [touched, setTouched] = useState(false);
  const { loading, run } = useServerAction();
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const err = { name: wajib(f.name, "Nama tim") ?? (v.teams.some((t) => t.name.toLowerCase() === f.name.trim().toLowerCase()) ? "Nama tim sudah dipakai" : undefined), quota: Number(f.quota) >= 5 ? undefined : "Kuota minimal 5 pemain" };
  const submit = () => {
    setTouched(true);
    if (Object.values(err).some(Boolean)) return;
    void run(() => { createTeam({ name: f.name.trim(), ku: Number(f.ku), level: f.level, coachId: f.coachId, quota: Number(f.quota), locationId: f.locationId, slot: `${f.day} ${f.time.replace(":", ".")}` }); toast(`${f.name.trim()} dibuat`); onClose(); });
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Buat tim" footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} onClick={submit}>Buat tim</Button></>}>
      <div className="flex flex-col gap-4">
        <Input label="Nama tim" value={f.name} error={touched ? err.name : undefined} onChange={set("name")} />
        <div className="grid grid-cols-2 gap-3">
          <Select label="Kelompok umur" value={f.ku} onChange={set("ku")}>{KU_LIST.map((k) => <option key={k} value={k}>KU{k}</option>)}</Select>
          <Select label="Level" value={f.level} onChange={set("level")}><option>Fun</option><option>Development</option><option>Elite</option></Select>
          <Select label="Pelatih kepala" value={f.coachId} onChange={set("coachId")}>{!coaches.length && <option value="">Belum ada pelatih</option>}{coaches.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
          <Input label="Kuota pemain" type="number" min={5} value={f.quota} error={touched ? err.quota : undefined} onChange={set("quota")} />
          <Select label="Hari latihan" value={f.day} onChange={set("day")}>{DAYS.map((d) => <option key={d}>{d}</option>)}</Select>
          <Input label="Jam" type="time" value={f.time} onChange={set("time")} />
        </div>
        <Select label="Lokasi" value={f.locationId} onChange={set("locationId")}>{!locations.length && <option value="">Belum ada lokasi</option>}{locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</Select>
      </div>
    </Dialog>
  );
}

export default function TimPage() {
  const v = useView();
  const [create, setCreate] = useState<{ ku?: number } | null>(null);
  return (
    <>
      <PageHeader title="Tim & KU" sub={`${v.teams.length} tim${v.primary ? ` · acuan ${v.primary.name} ${tanggalSaja(v.acuan)}` : ""}`}>
        {v.teams.length > 0 && <ButtonLink variant="secondary" href="/admin/tim/kenaikan-ku">Kenaikan KU</ButtonLink>}
        <Button onClick={() => setCreate({})}>Buat tim</Button>
      </PageHeader>
      {v.teams.length === 0 && <Card><EmptyState icon={Layers} title="Belum ada tim" desc="Mulai dari saran tim per kelompok umur:">{KU_LIST.map((ku) => <Button key={ku} variant="secondary" onClick={() => setCreate({ ku })}>KU{ku} Development</Button>)}</EmptyState></Card>}
      <div className="grid grid-cols-3 items-start gap-5">
        {v.teams.map((t) => {
          const m = v.members(t.id);
          const coach = v.staffer(t.coachId);
          return (
            <Link key={t.id} href={`/admin/tim/${t.id}`} className="rounded-card">
              <Card className="flex flex-col gap-3 hover:bg-canvas">
                <div className="flex justify-between"><Badge tone="green">KU{t.ku}</Badge><Badge tone={t.level === "Elite" ? "brand" : "neutral"}>{t.level}</Badge></div>
                <h2 className="t-h3">{t.name}</h2>
                <div className="flex items-center gap-2.5"><Avatar initials={coach?.initials ?? "–"} /><span><span className="t-medium block">{coach?.name ?? "Belum ada pelatih"}</span><span className="t-caption text-ink-2">Pelatih kepala</span></span></div>
                <KV label="Pemain">{m.length} / {t.quota}</KV>
                <KV label="Kehadiran 30 hr">{m.length ? persen(attendanceRate(m)) : "–"}</KV>
                {m.length >= t.quota && <Note tone="warning" icon={Users}>Kuota penuh — play-up butuh slot</Note>}
              </Card>
            </Link>
          );
        })}
      </div>
      {create && <TeamDialog ku={create.ku} onClose={() => setCreate(null)} />}
    </>
  );
}
