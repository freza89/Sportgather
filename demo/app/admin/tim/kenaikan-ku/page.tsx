"use client";
import { CheckCircle2, Layers } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, Note, StatCard } from "@/components/ui/display";
import { Checkbox } from "@/components/ui/extra";
import { Select } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { Table } from "@/components/ui/table";
import { NEXT_ACUAN } from "@/lib/constants";
import { tanggalSaja, usia } from "@/lib/format";
import { ageAt, kuFor, kuLabel } from "@/lib/ku";
import { useServerAction } from "@/lib/use-server-action";
import { applyPromotion } from "@/store/actions/people";
import { toast } from "@/store/toast";
import type { Ku, Player } from "@/store/types";
import { useView, type View } from "@/store/view";

const NONE = "tanpa-tim";
interface Row { p: Player; to: Ku; target: string | null; note: string; decide: boolean }

/** Tim tujuan: level yang sama di KU baru, selama kuotanya masih ada setelah pemain lama keluar. */
function plan(v: View): Row[] {
  const next = (p: Player) => kuFor(p.dob, NEXT_ACUAN, v.kuRule);
  const leaves = (p: Player) => { const t = v.team(p.teamId); const ku = next(p); return !!t && (ku === "lulus" || ku > t.ku); };
  const room = new Map(v.teams.map((t) => [t.id, t.quota - v.members(t.id).filter((p) => !leaves(p)).length]));
  return v.active.filter(leaves).map((p) => {
    const to = next(p);
    if (to === "lulus") return { p, to, target: NONE, note: "Melewati batas usia KU16", decide: false };
    const level = v.team(p.teamId)?.level === "Elite" ? "Elite" : "Development";
    const t = v.teams.find((x) => x.ku === to && x.level === level);
    const left = t ? (room.get(t.id) ?? 0) : 0;
    if (!t || left <= 0) return { p, to, target: null, note: t ? `${t.name} penuh` : `Belum ada tim KU${to} ${level}`, decide: true };
    room.set(t.id, left - 1);
    return { p, to, target: t.id, note: "–", decide: false };
  });
}

function KenaikanForm() {
  const v = useView();
  const [rows] = useState(() => plan(v));
  const [off, setOff] = useState<string[]>([]);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [confirm, setConfirm] = useState(false);
  const [tell, setTell] = useState(true);
  const [done, setDone] = useState<number | null>(null);
  const { loading, run } = useServerAction();
  const targetOf = (r: Row) => choice[r.p.id] ?? r.target;
  const on = rows.filter((r) => !off.includes(r.p.id));
  const undecided = on.filter((r) => !targetOf(r));
  const load = useMemo(() => {
    const leaving = new Set(on.map((r) => r.p.id));
    const n = new Map(v.teams.map((t) => [t.id, v.members(t.id).filter((p) => !leaving.has(p.id)).length]));
    for (const r of on) { const t = choice[r.p.id] ?? r.target; if (t && n.has(t)) n.set(t, (n.get(t) ?? 0) + 1); }
    return n;
  }, [on, choice, v]);
  const over = v.teams.filter((t) => (load.get(t.id) ?? 0) > t.quota);

  if (done !== null) return <Card><EmptyState icon={CheckCircle2} title={`${done} pemain dipindahkan`} desc="Tim sudah diperbarui. KU di daftar pemain mengikuti acuan baru setelah kompetisi 2028 dijadikan acuan utama."><ButtonLink href="/admin/tim">Lihat tim</ButtonLink><ButtonLink variant="secondary" href="/admin/musim">Atur kompetisi</ButtonLink></EmptyState></Card>;
  const apply = () => run(() => { applyPromotion(on.map((r) => { const t = targetOf(r); return { playerId: r.p.id, teamId: t === NONE ? null : t }; }), tell); toast(`Kenaikan KU diterapkan ke ${on.length} pemain`); setConfirm(false); setDone(on.length); });

  return (
    <>
      <PageHeader title="Kenaikan KU" sub="Pindahkan pemain ke KU baru saat musim berganti">
        <ButtonLink variant="secondary" href="/admin/tim">Batal</ButtonLink>
        <Button disabled={!on.length || undecided.length > 0 || over.length > 0} onClick={() => setConfirm(true)}>Terapkan ke {on.length} pemain</Button>
      </PageHeader>
      <div className="grid grid-cols-3 gap-5">
        <StatCard label="Akan naik KU" value={String(rows.length)} hint="Usia melewati batas KU tim sekarang" />
        <StatCard label="Tetap di tim" value={String(v.active.length - rows.length)} hint={`Termasuk ${v.active.filter((p) => !p.teamId).length} pemain tanpa tim`} />
        <StatCard label="Butuh keputusan" value={String(undecided.length)} hint={undecided.length ? "Kuota penuh atau tim belum ada" : "Semua sudah diputuskan"} hintTone={undecided.length ? "warning" : "success"} />
      </div>
      <Note icon={Layers}>Dihitung dari acuan musim baru: Liga Pelajar {tanggalSaja(NEXT_ACUAN)} · aturan “KU-N = {v.kuRule === "MAX_N" ? "maksimal" : "di bawah"} N tahun”.</Note>
      {over.length > 0 && <Note tone="warning">Melebihi kuota: {over.map((t) => `${t.name} (${load.get(t.id)}/${t.quota})`).join(", ")}. Pilih tim lain atau lepas centang beberapa pemain.</Note>}
      <Table caption="Pemain yang naik KU" rows={[...rows.filter((r) => r.decide), ...rows.filter((r) => !r.decide)]} rowKey={(r) => r.p.id} empty={<EmptyState title="Tidak ada pemain yang perlu naik KU" />} columns={[
        { key: "c", header: <span className="sr-only">Pilih</span>, width: 56, cell: (r) => <Checkbox hideLabel label={`Ikutkan ${r.p.name}`} checked={!off.includes(r.p.id)} onChange={(c) => setOff(c ? off.filter((x) => x !== r.p.id) : [...off, r.p.id])} /> },
        { key: "p", header: "Pemain", cell: (r) => <span className="flex items-center gap-2.5"><Avatar initials={r.p.initials} photo={r.p.photo} /><span className="t-medium">{r.p.name}</span></span> },
        { key: "u", header: "Usia di acuan baru", cell: (r) => usia(ageAt(r.p.dob, NEXT_ACUAN)) },
        { key: "d", header: "Dari", cell: (r) => <Badge>{v.team(r.p.teamId)?.name}</Badge> },
        { key: "k", header: "Ke", width: 250, cell: (r) => r.decide ? (
          <Select label={targetOf(r) ? `Tim ${kuLabel(r.to)}` : `Pilih tim ${kuLabel(r.to)}`} value={targetOf(r) ?? ""} disabled={off.includes(r.p.id)} onChange={(e) => setChoice({ ...choice, [r.p.id]: e.target.value })}>
            <option value="" disabled>Pilih tim</option>
            {v.teams.filter((t) => t.ku === r.to).map((t) => <option key={t.id} value={t.id} disabled={(load.get(t.id) ?? 0) >= t.quota && targetOf(r) !== t.id}>{t.name} ({load.get(t.id)}/{t.quota})</option>)}
            <option value={NONE}>Tanpa tim dulu</option>
          </Select>
        ) : <Badge tone={r.target === NONE ? "neutral" : "green"}>{r.target === NONE ? "Lulus akademi" : v.team(r.target)?.name}</Badge> },
        { key: "n", header: "Catatan", cell: (r) => r.note },
      ]} />
      <Dialog open={confirm} onOpenChange={setConfirm} title={`Pindahkan ${on.length} pemain?`} desc="Riwayat kehadiran dan penilaian tetap tersimpan." footer={<><Button variant="secondary" onClick={() => setConfirm(false)}>Batal</Button><Button loading={loading} onClick={apply}>Terapkan</Button></>}>
        <Checkbox label="Kirim info ke orang tua lewat WhatsApp" checked={tell} onChange={setTell} />
      </Dialog>
    </>
  );
}

export default function KenaikanPage() {
  return <KenaikanForm />;
}
