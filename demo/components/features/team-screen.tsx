"use client";
import { Layers, Search, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, Note, StatCard } from "@/components/ui/display";
import { Input } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { Table } from "@/components/ui/table";
import { persen, usia } from "@/lib/format";
import { ageAt, kuLabel, playStatus } from "@/lib/ku";
import { attendanceRate } from "@/lib/stats";
import { useServerAction } from "@/lib/use-server-action";
import { addToTeam } from "@/store/actions/people";
import { toast } from "@/store/toast";
import type { Player, Team } from "@/store/types";
import { useView, type View } from "@/store/view";

function AddDialog({ team, v, onClose }: { team: Team; v: View; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [pick, setPick] = useState<Player | null>(null);
  const { loading, run } = useServerAction();
  const term = q.trim().toLowerCase();
  const inTeam = new Set(v.members(team.id).map((p) => p.id));
  const requested = new Set(v.pendingApprovals.filter((a) => a.type === "play_down" && a.toTeamId === team.id).map((a) => a.playerId));
  const rank = (p: Player) => (v.ku(p) === team.ku ? (p.teamId ? 1 : 0) : 2);
  const list = v.active.filter((p) => !inTeam.has(p.id) && !requested.has(p.id) && p.name.toLowerCase().includes(term)).toSorted((a, b) => rank(a) - rank(b)).slice(0, 8);
  const kind = pick && playStatus(v.ku(pick), team);
  const add = () => pick && run(() => {
    const r = addToTeam(pick, team);
    toast(r === "added" ? `${pick.name} masuk ke ${team.name}` : r === "approved" ? `Play-down ${pick.name} ke ${team.name} berlaku` : "Permintaan play-down terkirim ke owner", { tone: r === "requested" ? "info" : "success" });
    onClose();
  });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={`Tambah pemain ke ${team.name}`} footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} disabled={!pick} onClick={add}>{kind === "play_down" && v.role !== "owner" ? "Ajukan ke owner" : "Tambahkan"}</Button></>}>
      <div className="flex flex-col gap-3">
        <Input label="Cari pemain" type="search" value={q} onChange={(e) => { setQ(e.target.value); setPick(null); }} />
        <div className="flex max-h-72 flex-col overflow-y-auto" role="group" aria-label="Hasil pencarian">
          {list.map((p) => {
            const s = playStatus(v.ku(p), team);
            return (
              <button key={p.id} type="button" aria-pressed={pick === p} onClick={() => setPick(p)} className={`flex items-center gap-3 rounded-control px-3 py-2.5 text-left ${pick === p ? "bg-brand-tint" : "hover:bg-canvas"}`}>
                <Avatar initials={p.initials} photo={p.photo} /><span className="flex-1"><span className="t-medium block">{p.name}</span><span className="t-caption text-ink-2">{kuLabel(v.ku(p))} · {v.team(p.teamId)?.name ?? "belum ada tim"}</span></span>
                {s !== "ok" && <Badge tone={s === "play_up" ? "info" : "warning"}>{s === "play_up" ? "Play-up" : "Play-down"}</Badge>}
              </button>
            );
          })}
          {!list.length && <p className="t-small py-4 text-center text-ink-2">Tidak ada pemain yang cocok.</p>}
        </div>
        {kind === "play_down" && <Note tone="warning">{v.role === "owner" ? "Play-down langsung berlaku karena Anda owner. Pemain" : "Pemain dari KU lebih tua butuh persetujuan owner dan"} tidak bisa ikut kompetisi resmi di tim ini.</Note>}
        {kind === "play_up" && <Note>Play-up langsung berlaku. Pemain pindah dari tim lamanya.</Note>}
      </div>
    </Dialog>
  );
}

export function TeamScreen({ id }: { id: string }) {
  const v = useView();
  const [adding, setAdding] = useState(false);
  const team = v.team(id);
  if (!team) return <><PageHeader title="Detail tim" /><Card><EmptyState title="Tim tidak ditemukan"><ButtonLink href="/admin/tim">Ke daftar tim</ButtonLink></EmptyState></Card></>;
  const m = v.members(id);
  const full = m.length >= team.quota;
  const up = m.filter((p) => v.ku(p) !== team.ku && playStatus(v.ku(p), team) === "play_up");
  const month = v.sessions.filter((x) => x.teamId === id && x.date.startsWith(v.period) && x.status !== "cancelled");
  const matches = month.filter((x) => x.type === "match").length;
  const status = (p: Player) => {
    const s = playStatus(v.ku(p), team);
    return s === "ok" ? <Badge tone="success">Sesuai KU</Badge> : <Badge tone={s === "play_up" ? "info" : "warning"}>{s === "play_up" ? "Play-up" : "Play-down"} dari {kuLabel(v.ku(p))}</Badge>;
  };
  return (
    <>
      <PageHeader title={team.name} sub={[v.staffer(team.coachId)?.name, team.slots.join(" & "), v.location(team.locationId)?.name].filter(Boolean).join(" · ")}>
        <Button variant="secondary" disabled={full} aria-describedby={full ? "kuota-penuh" : undefined} onClick={() => setAdding(true)}>Tambah pemain</Button>
        <ButtonLink href={`/admin/jadwal?tim=${id}`}>Jadwalkan sesi</ButtonLink>
      </PageHeader>
      {full && <p id="kuota-penuh" className="t-small -mt-2 text-right text-warning">Kuota penuh. Pindahkan pemain dulu untuk menambah yang baru.</p>}
      <div className="grid grid-cols-4 gap-5">
        <StatCard label="Pemain" value={`${m.length} / ${team.quota}`} hint={full ? "Kuota penuh" : `${team.quota - m.length} slot tersisa`} hintTone={full ? "warning" : "neutral"} />
        <StatCard label="Kehadiran 30 hr" value={m.length ? persen(attendanceRate(m)) : "–"} hint="Target ≥85%" hintTone={m.length && attendanceRate(m) >= 0.85 ? "success" : "neutral"} />
        <StatCard label="Play-up" value={String(up.length)} hint={up.length ? `dari ${[...new Set(up.map((p) => kuLabel(v.ku(p))))].join(", ")}` : "Semua sesuai KU"} />
        <StatCard label="Sesi bulan ini" value={String(month.length)} hint={matches ? `${matches} pertandingan` : "Belum ada pertandingan"} />
      </div>
      <Table caption={`Pemain ${team.name}`} rows={m} rowKey={(p) => p.id} empty={<EmptyState icon={Users} title="Belum ada pemain di tim ini"><Button onClick={() => setAdding(true)}><Search size={18} strokeWidth={1.75} aria-hidden />Cari pemain</Button></EmptyState>} columns={[
        { key: "p", header: "Pemain", width: "34%", cell: (p) => <span className="flex items-center gap-2.5"><Avatar initials={p.initials} photo={p.photo} /><Link href={`/admin/pemain/${p.id}`} className="t-medium flex min-h-6 items-center hover:underline">{p.name}</Link></span> },
        { key: "n", header: "No.", cell: (p) => p.number },
        { key: "o", header: "Posisi", cell: (p) => p.position },
        { key: "u", header: "Usia", cell: (p) => usia(ageAt(p.dob, v.acuan)) },
        { key: "k", header: "Status KU", cell: status },
        { key: "h", header: "Hadir", align: "right", cell: (p) => (p.attendance30d === null ? "–" : persen(p.attendance30d)) },
      ]} />
      <Note tone="warning" icon={Layers}>Play-down (pemain bermain di KU lebih muda) butuh persetujuan owner dan tidak berlaku untuk kompetisi resmi.</Note>
      {adding && <AddDialog team={team} v={v} onClose={() => setAdding(false)} />}
    </>
  );
}
