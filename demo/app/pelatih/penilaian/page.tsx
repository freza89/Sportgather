"use client";
import { ClipboardCheck, Star, Users } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { MobilePage } from "@/components/shell/mobile-shell";
import { Button } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState } from "@/components/ui/display";
import { IconBox, RowCard } from "@/components/ui/extra";
import { Chip, Tabs } from "@/components/ui/nav";
import { Dialog } from "@/components/ui/overlay";
import { bulanPendek, periode, tanggalPendek, timPendek } from "@/lib/format";
import { averageScore, averageScores, monthlyRecap, needsSharing, nilai, presentPlayers, reportOf, scoredSessions, sessionsToScore } from "@/lib/rapor";
import { useServerAction } from "@/lib/use-server-action";
import { shareReports } from "@/store/actions/assessment";
import { toast } from "@/store/toast";
import { byTime, useView, type View } from "@/store/view";

type Tab = "sesi" | "rekap";
const TABS: { value: Tab; label: string }[] = [{ value: "sesi", label: "Per sesi" }, { value: "rekap", label: "Rekap bulanan" }];
const scoreUrl = (id: string) => `/pelatih/penilaian/sesi/?id=${id}`;

function SessionsTab({ v }: { v: View }) {
  const teams = new Set(v.coachTeams.map((t) => t.id));
  const todo = sessionsToScore(v).toSorted(byTime);
  const unmarked = v.sessions.filter((x) => x.teamId && teams.has(x.teamId) && x.date <= v.today && (x.status === "scheduled" || x.status === "ongoing") && !v.attendance.some((a) => a.sessionId === x.id)).toSorted(byTime);
  const done = scoredSessions(v).filter((s) => !todo.some((x) => x.id === s.id));
  const live = new Set(v.sessions.map((x) => x.id));
  return (
    <>
      <h2 className="t-h3">Perlu dinilai</h2>
      {todo.length + unmarked.length === 0 && <Card className="shrink-0"><EmptyState icon={Star} title="Semua sesi sudah dinilai" desc="Sesi berikutnya muncul di sini setelah absensi disimpan." /></Card>}
      {todo.map((x) => <RowCard key={x.id} href={scoreUrl(x.id)} lead={<IconBox icon={Star} />} title={v.team(x.teamId)?.name} sub={`${tanggalPendek(x.date)} · ${x.start} · ${presentPlayers(v, x.id).length} pemain hadir`} right={<Badge tone="warning">Nilai</Badge>} />)}
      {unmarked.map((x) => <RowCard key={x.id} href={`/pelatih/absensi/${x.id}`} lead={<IconBox icon={ClipboardCheck} />} title={v.team(x.teamId)?.name} sub={`${tanggalPendek(x.date)} · ${x.start} · isi absensi dulu`} right={<Badge>Absensi</Badge>} />)}
      {done.length > 0 && <h2 className="t-h3">Sudah dinilai</h2>}
      {done.slice(0, 12).map((s) => <RowCard key={s.id} href={live.has(s.id) ? scoreUrl(s.id) : undefined} title={v.team(s.teamId)?.name} sub={`${tanggalPendek(s.date)} · ${s.rows.length} pemain dinilai`} right={v.pendingScores.includes(s.id) ? <Badge tone="warning">Menunggu sinkron</Badge> : <span className="t-h3">{averageScore({ scores: averageScores(v.skillAspects, s.rows) })}</span>} />)}
    </>
  );
}

function PenilaianPage({ initial }: { initial: Tab }) {
  const v = useView();
  const [tab, setTab] = useState<Tab>(initial);
  const [teamId, setTeamId] = useState(v.coachTeams[0]?.id ?? "");
  const months = [...new Set([v.period, ...scoredSessions(v).map((s) => s.date.slice(0, 7))])].sort().reverse();
  const waitingIn = (id: string, m: string) => v.members(id).filter((p) => needsSharing(v, p.id, m));
  // Bulan yang sudah selesai tetapi rapornya belum dibagikan didahulukan.
  const [month, setMonth] = useState(() => months.find((m) => m < v.period && v.coachTeams.some((t) => waitingIn(t.id, m).length)) ?? months[0]);
  const [confirm, setConfirm] = useState(false);
  const { loading, run } = useServerAction();
  if (!v.coachTeams.length) return <MobilePage title="Penilaian"><Card><EmptyState icon={Users} title="Belum ada tim" desc="Penilaian bisa diisi setelah Anda punya tim dan sesi latihan." /></Card></MobilePage>;
  const members = v.members(teamId);
  const recaps = members.flatMap((p) => { const r = monthlyRecap(v, p.id, month); return r ? [r] : []; });
  const team = averageScores(v.skillAspects, recaps);
  const weakest = Object.entries(team).sort((a, b) => a[1] - b[1])[0];
  const waiting = waitingIn(teamId, month);
  const running = month === v.period;
  const share = () => run(() => {
    const n = shareReports(month, waiting.map((p) => ({ playerId: p.id, note: ((v.drafts[`rapor-${p.id}-${month}`] as string | undefined) ?? reportOf(v, p.id, month)?.note ?? "").trim() })));
    setConfirm(false);
    toast(`${n} rapor ${periode(month)} dibagikan`);
  });
  return (
    <MobilePage title="Penilaian" sub="Diisi setelah sesi, direkap tiap bulan" footer={tab === "rekap" && !running && waiting.length > 0 ? <Button block onClick={() => setConfirm(true)}>Bagikan {waiting.length} rapor {bulanPendek(month)}</Button> : undefined}>
      <div className="shrink-0"><Tabs label="Penilaian" tabs={TABS} value={tab} onChange={setTab} /></div>
      {tab === "sesi" ? <SessionsTab v={v} /> : (
        <>
          <div className="flex shrink-0 flex-col">
            <div className="flex gap-2" role="group" aria-label="Pilih tim">{v.coachTeams.map((t) => <Chip key={t.id} active={t.id === teamId} onClick={() => setTeamId(t.id)}>{timPendek(t.name)}</Chip>)}</div>
            <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Pilih bulan">{months.map((m) => <Chip key={m} active={m === month} onClick={() => setMonth(m)}>{periode(m, true)}{m === v.period ? " · berjalan" : ""}</Chip>)}</div>
          </div>
          {recaps.length === 0 ? <Card className="shrink-0"><EmptyState icon={Star} title={`Belum ada nilai di ${periode(month)}`} desc="Rekap terisi otomatis setiap kali Anda menilai sesi latihan." /></Card> : (
            <Card tone="navy" className="flex shrink-0 items-center gap-4 p-4">
              <div><p className="t-hero">{averageScore({ scores: team })}</p><p className="t-caption text-navy-muted">rata-rata tim</p></div>
              <div className="t-small flex-1 text-navy-muted"><p>{recaps.length} dari {members.length} pemain punya nilai</p>{weakest && <p>Perlu dilatih: {weakest[0]} ({nilai(weakest[1])})</p>}</div>
            </Card>
          )}
          {recaps.length > 0 && members.map((p) => {
            const r = monthlyRecap(v, p.id, month);
            const shared = reportOf(v, p.id, month) && !needsSharing(v, p.id, month);
            return <RowCard key={p.id} href={`/pelatih/penilaian/${p.id}/?bulan=${month}`} lead={<Avatar initials={p.initials} photo={p.photo} size={36} />} title={p.name} sub={r ? `${r.sessions} sesi${shared ? " · sudah dibagikan" : running ? "" : " · belum dibagikan"}` : "Belum dinilai"} right={<span className="t-h3">{r ? averageScore(r) : "–"}</span>} />;
          })}
        </>
      )}
      <Dialog open={confirm} onOpenChange={setConfirm} title={`Bagikan ${waiting.length} rapor?`} desc={`Rekap ${periode(month)} ${v.team(teamId)?.name} dikirim ke orang tua lewat aplikasi dan WhatsApp. Untuk menambah catatan pribadi, buka nama pemainnya dulu.`} footer={<><Button variant="secondary" onClick={() => setConfirm(false)}>Batal</Button><Button loading={loading} onClick={share}>Bagikan</Button></>}><span /></Dialog>
    </MobilePage>
  );
}

function WithTab() {
  const initial: Tab = useSearchParams().get("tab") === "rekap" ? "rekap" : "sesi";
  return <PenilaianPage key={initial} initial={initial} />;
}

export default function Page() {
  return <Suspense><WithTab /></Suspense>;
}
