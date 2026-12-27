"use client";
import { Layers, Trophy } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, Note } from "@/components/ui/display";
import { Checkbox, MoreMenu, RadioCard } from "@/components/ui/extra";
import { Input } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { Table } from "@/components/ui/table";
import { KU_LIST } from "@/lib/constants";
import { inisial, tanggalBulan, tanggalSaja } from "@/lib/format";
import { ageAt, kuChanges, kuLabel } from "@/lib/ku";
import { useServerAction } from "@/lib/use-server-action";
import { wajib } from "@/lib/validasi";
import { addCompetition, applyKuRule, setPrimaryCompetition, updateSeason } from "@/store/actions/club";
import { toast } from "@/store/toast";
import type { Competition, KuRule } from "@/store/types";
import { useView } from "@/store/view";

const RULES: { rule: KuRule; title: string; desc: string }[] = [
  { rule: "UNDER_N", title: "KU-N = di bawah N tahun", desc: "Usia pada tanggal acuan < N" },
  { rule: "MAX_N", title: "KU-N = maksimal N tahun", desc: "Usia pada tanggal acuan ≤ N" },
];
const STATUS = { primary: ["brand", "Acuan utama"], registration: ["info", "Pendaftaran"], done: ["neutral", "Selesai"] } as const;

type Change = { rule: KuRule } | { competition: Competition };

function PreviewDialog({ change, onClose }: { change: Change | null; onClose: () => void }) {
  const v = useView();
  const { loading, run } = useServerAction();
  if (!change) return null;
  const to = "rule" in change ? { ref: v.acuan, rule: change.rule } : { ref: change.competition.acuan, rule: v.kuRule };
  const changes = kuChanges(v.players, { ref: v.acuan, rule: v.kuRule }, to);
  const graduated = changes.filter((c) => c.after === "lulus").length;
  const save = () =>
    run(() => {
      if ("rule" in change) applyKuRule(change.rule);
      else setPrimaryCompetition(change.competition.id);
      toast(`Tersimpan. KU ${changes.length} pemain dihitung ulang`);
      onClose();
    });
  return (
    <Dialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={`${changes.length} pemain berubah KU`}
      desc={"rule" in change ? `Aturan baru: ${RULES.find((r) => r.rule === change.rule)?.title}` : `Acuan baru: ${change.competition.name}, ${tanggalSaja(change.competition.acuan)}`}
      footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} onClick={save}>Simpan & hitung ulang</Button></>}
    >
      <div className="flex flex-col gap-3">
        <ul className="flex flex-col">
          {changes.slice(0, 5).map((c) => (
            <li key={c.player.id} className="flex items-center gap-3 border-b border-line py-2.5">
              <Avatar initials={c.player.initials} photo={c.player.photo} />
              <span className="min-w-0 flex-1"><span className="t-medium block">{c.player.name}</span><span className="t-caption text-ink-2">{ageAt(c.player.dob, to.ref).years} tahun di tanggal acuan</span></span>
              <Badge>{kuLabel(c.before)}</Badge><span aria-label="menjadi">→</span><Badge tone="green">{kuLabel(c.after)}</Badge>
            </li>
          ))}
        </ul>
        {changes.length > 5 && <p className="t-small text-ink-2">dan {changes.length - 5} pemain lain.</p>}
        {graduated > 0 && <Note tone="warning">{graduated} pemain melewati batas usia KU16 dan menjadi “Lulus akademi”.</Note>}
        <Note>Tim pemain tidak dipindahkan otomatis. Sesuaikan lewat Tim & KU setelah disimpan.</Note>
      </div>
    </Dialog>
  );
}

function CompetitionDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [f, setF] = useState({ name: "", organizer: "", acuan: "" });
  const [kus, setKus] = useState<number[]>([]);
  const [touched, setTouched] = useState(false);
  const { loading, run } = useServerAction();
  const err = { name: wajib(f.name, "Nama kompetisi"), organizer: wajib(f.organizer, "Penyelenggara"), acuan: wajib(f.acuan, "Tanggal acuan"), kus: kus.length ? undefined : "Pilih minimal satu KU" };
  const submit = () => {
    setTouched(true);
    if (Object.values(err).some(Boolean)) return;
    void run(() => {
      addCompetition({ ...f, kind: "Turnamen", kus: kus.toSorted((a, b) => a - b) });
      toast("Kompetisi ditambahkan");
      onClose();
    });
  };
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()} title="Tambah kompetisi" footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} onClick={submit}>Tambah kompetisi</Button></>}>
      <div className="flex flex-col gap-4">
        <Input label="Nama kompetisi" value={f.name} error={touched ? err.name : undefined} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <Input label="Penyelenggara" value={f.organizer} error={touched ? err.organizer : undefined} onChange={(e) => setF({ ...f, organizer: e.target.value })} />
        <Input label="Tanggal acuan KU" type="date" value={f.acuan} error={touched ? err.acuan : undefined} onChange={(e) => setF({ ...f, acuan: e.target.value })} />
        <fieldset>
          <legend className="t-caption-bold text-ink-2">KU diikuti</legend>
          <div className="flex flex-wrap gap-x-5">{KU_LIST.map((k) => <Checkbox key={k} label={`KU${k}`} checked={kus.includes(k)} onChange={(c) => setKus(c ? [...kus, k] : kus.filter((x) => x !== k))} />)}</div>
          {touched && err.kus && <p className="t-caption text-danger">{err.kus}</p>}
        </fieldset>
      </div>
    </Dialog>
  );
}

function SeasonDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const v = useView();
  const [f, setF] = useState({ name: v.club.season.name, start: v.club.season.start, end: v.club.season.end });
  const { loading, run } = useServerAction();
  const error = f.end <= f.start ? "Tanggal selesai harus setelah tanggal mulai" : undefined;
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()} title="Atur musim" footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} disabled={!!error || !f.name.trim()} onClick={() => run(() => { updateSeason(f); toast("Musim diperbarui"); onClose(); })}>Simpan</Button></>}>
      <div className="flex flex-col gap-4">
        <Input label="Nama musim" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <Input label="Mulai" type="date" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} />
        <Input label="Selesai" type="date" value={f.end} error={error} onChange={(e) => setF({ ...f, end: e.target.value })} />
      </div>
    </Dialog>
  );
}

export default function MusimPage() {
  const v = useView();
  const [change, setChange] = useState<Change | null>(null);
  const [dialog, setDialog] = useState<"competition" | "season" | null>(null);
  const { season } = v.club;
  return (
    <>
      <PageHeader title="Musim & kompetisi" sub="Tanggal acuan kompetisi menentukan KU setiap pemain">
        <Button onClick={() => setDialog("competition")}>Tambah kompetisi</Button>
      </PageHeader>
      <div className="flex items-start gap-6">
        <Card tone="navy" className="flex w-[360px] shrink-0 flex-col items-start gap-2.5">
          <Badge tone="green">Musim aktif</Badge>
          <p className="t-h1">{season.name}</p>
          <p className="t-small text-navy-muted">{tanggalBulan(season.start)} – {tanggalSaja(season.end)} · {v.teams.length} tim · {v.active.length} pemain</p>
          <Button variant="secondary" block onClick={() => setDialog("season")}>Atur musim</Button>
        </Card>
        <Card className="flex flex-1 flex-col gap-3.5">
          <div className="flex items-center justify-between"><h2 className="t-h3">Aturan perhitungan KU</h2><Badge>Belum final</Badge></div>
          <div className="grid grid-cols-2 gap-3">
            {RULES.map((r) => <RadioCard key={r.rule} name="aturan-ku" checked={v.kuRule === r.rule} onChange={() => setChange({ rule: r.rule })} title={r.title} desc={r.desc} />)}
          </div>
          <Note icon={Layers}>Aturan dipakai untuk semua kompetisi musim ini. Perubahan aturan akan menghitung ulang KU semua pemain.</Note>
        </Card>
      </div>
      <h2 className="t-h2">Kompetisi {season.name.toLowerCase()}</h2>
      <Table
        caption="Daftar kompetisi"
        rows={v.competitions}
        rowKey={(c) => c.id}
        empty={<EmptyState icon={Trophy} title="Belum ada kompetisi" desc="Tambahkan kompetisi utama agar KU pemain bisa dihitung."><Button onClick={() => setDialog("competition")}>Tambah kompetisi</Button></EmptyState>}
        columns={[
          { key: "k", header: "Kompetisi", cell: (c) => <span className="flex items-center gap-2.5"><Avatar initials={inisial(c.name)} /><span><span className="t-medium block">{c.name}</span><span className="t-caption text-ink-2">{c.kind}</span></span></span> },
          { key: "p", header: "Penyelenggara", cell: (c) => c.organizer },
          { key: "a", header: "Tanggal acuan KU", cell: (c) => tanggalSaja(c.acuan) },
          { key: "u", header: "KU diikuti", cell: (c) => c.kus.map((k) => `KU${k}`).join(" · ") },
          { key: "t", header: "Tim terdaftar", cell: (c) => c.teams },
          { key: "s", header: "Status", cell: (c) => <Badge tone={STATUS[c.status][0]}>{STATUS[c.status][1]}</Badge> },
          { key: "m", header: <span className="sr-only">Aksi</span>, width: 56, cell: (c) => <MoreMenu label={`Aksi untuk ${c.name}`} items={[{ label: "Jadikan acuan utama", disabled: c.status === "primary", onSelect: () => setChange({ competition: c }) }]} /> },
        ]}
      />
      <PreviewDialog change={change} onClose={() => setChange(null)} />
      {dialog === "competition" && <CompetitionDialog open onClose={() => setDialog(null)} />}
      {dialog === "season" && <SeasonDialog open onClose={() => setDialog(null)} />}
    </>
  );
}
