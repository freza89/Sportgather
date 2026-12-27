"use client";
import { Star } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { SkillBars } from "@/components/features/skill-bars";
import { MobilePage } from "@/components/shell/mobile-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, Note } from "@/components/ui/display";
import { Textarea } from "@/components/ui/form";
import { Chip, Tabs } from "@/components/ui/nav";
import { Dialog } from "@/components/ui/overlay";
import { bulanPendek, periode, tanggalPendek } from "@/lib/format";
import { averageScore, monthlyRecap, needsSharing, previousScores, reportOf, trend } from "@/lib/rapor";
import { useServerAction } from "@/lib/use-server-action";
import { shareReports } from "@/store/actions/assessment";
import { toast } from "@/store/toast";
import { useView } from "@/store/view";

const BACK = "/pelatih/penilaian/?tab=rekap";

/** Perkembangan satu pemain: rekap bulanan dari nilai tiap sesi, lalu dibagikan sebagai rapor. */
export function AssessmentScreen({ playerId }: { playerId: string }) {
  const v = useView();
  const asked = useSearchParams().get("bulan");
  const months = [...new Set([v.period, ...v.assessments.filter((a) => a.playerId === playerId).map((a) => a.period), ...v.sessionScores.filter((r) => r.playerId === playerId).map((r) => r.date.slice(0, 7))])].sort().reverse();
  const [picked, setPicked] = useState(asked);
  const [tab, setTab] = useState<"ringkasan" | "sesi">("ringkasan");
  const [confirm, setConfirm] = useState(false);
  const { loading, run } = useServerAction();
  const p = v.player(playerId);
  const team = v.coachTeams.find((t) => v.members(t.id).some((m) => m.id === playerId));
  if (!p || !team) return <MobilePage title="Perkembangan" back={BACK}><Card><EmptyState title={v.coachTeams.length ? "Pemain tidak ada di tim Anda" : "Belum ada pemain untuk dinilai"}><ButtonLink href="/pelatih/tim">Lihat tim saya</ButtonLink></EmptyState></Card></MobilePage>;

  const hasScore = (m: string) => !!(monthlyRecap(v, playerId, m) ?? reportOf(v, playerId, m));
  const month = picked && months.includes(picked) ? picked : (months.find(hasScore) ?? v.period);
  const recap = monthlyRecap(v, playerId, month);
  const report = reportOf(v, playerId, month);
  const scores = recap?.scores ?? report?.scores;
  const before = previousScores(v, playerId, month);
  const change = scores && before && trend(scores, before.scores);
  const waiting = needsSharing(v, playerId, month);
  const running = month === v.period;
  const key = `rapor-${playerId}-${month}`;
  const note = (v.drafts[key] as string | undefined) ?? report?.note ?? "";
  const members = v.members(team.id);
  const at = members.findIndex((m) => m.id === playerId);
  const next = members[(at + 1) % members.length];
  const share = () => run(() => {
    shareReports(month, [{ playerId, note: note.trim() }]);
    v.setDraft(key, undefined);
    setConfirm(false);
    toast(`Rapor ${p.name} dibagikan ke orang tua`);
  });
  const label = report ? "Perbarui rapor orang tua" : `Bagikan rapor ${bulanPendek(month)} ke orang tua`;
  return (
    <MobilePage title="Perkembangan" sub={`${p.name} · ${team.name}`} back={BACK} footer={waiting ? <Button block loading={loading && !confirm} onClick={() => (running ? setConfirm(true) : void share())}>{label}</Button> : undefined}>
      <Card className="flex shrink-0 items-center gap-2.5 p-3"><Avatar initials={p.initials} photo={p.photo} size={40} /><span className="min-w-0 flex-1"><span className="t-medium block truncate">{p.name}</span><span className="t-caption text-ink-2">Pemain {at + 1} dari {members.length}</span></span>{next.id !== playerId && <ButtonLink variant="ghost" className="px-2" href={`/pelatih/penilaian/${next.id}/?bulan=${month}`}>Berikutnya ›</ButtonLink>}</Card>
      <div className="flex shrink-0 gap-2 overflow-x-auto" role="group" aria-label="Pilih bulan">{months.map((m) => <Chip key={m} active={m === month} onClick={() => setPicked(m)}>{periode(m, true)}</Chip>)}</div>
      {!scores ? (
        <Card><EmptyState icon={Star} title={`Belum ada nilai di ${periode(month)}`} desc="Terisi setelah pemain ini hadir dan dinilai di sesi latihan."><ButtonLink href="/pelatih/penilaian">Nilai sesi latihan</ButtonLink></EmptyState></Card>
      ) : (
        <>
          <Card tone="navy" className="flex shrink-0 items-center gap-4 p-4">
            <div><p className="t-hero">{averageScore({ scores })}</p><p className="t-caption text-navy-muted">dari 5</p></div>
            <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
              <Badge tone={report && !waiting ? "success" : running ? "info" : "warning"}>{report && !waiting ? "Sudah dibagikan" : running ? "Masih berjalan" : "Belum dibagikan"}</Badge>
              <p className="t-small text-navy-muted">{recap ? `Rata-rata ${recap.sessions} sesi latihan` : "Penilaian bulanan"}</p>
              {change && <p className="t-small text-navy-muted">{change} dibanding {periode(before.period, true)}</p>}
            </div>
          </Card>
          <div className="shrink-0"><Tabs label="Perkembangan" value={tab} onChange={setTab} tabs={[{ value: "ringkasan", label: "Ringkasan" }, { value: "sesi", label: `Per sesi (${recap?.sessions ?? 0})` }]} /></div>
          {tab === "ringkasan" && (
            <>
              <SkillBars scores={scores} prev={before?.scores ?? {}} />
              {waiting ? <div className="shrink-0"><Textarea label="Catatan untuk orang tua" rows={3} value={note} hint="Tampil di rapor. Draf tersimpan otomatis" onChange={(e) => v.setDraft(key, e.target.value)} /></div> : note && <Card className="flex shrink-0 flex-col gap-1.5 p-4"><p className="t-caption-bold text-ink-2">Catatan untuk orang tua</p><p className="t-body">{note}</p></Card>}
            </>
          )}
          {tab === "sesi" && !recap && <Note>Bulan ini dinilai sekali sebulan, sebelum penilaian per sesi dipakai.</Note>}
          {tab === "sesi" && recap?.rows.map((r) => (
            <Card key={r.sessionId} className="flex shrink-0 flex-col gap-2 p-4">
              <div className="flex items-center justify-between"><p className="t-medium">{tanggalPendek(r.date)}</p><span className="t-caption-bold text-ink-2">Rata-rata {averageScore(r)}</span></div>
              <div className="flex flex-wrap gap-1.5">{Object.entries(r.scores).map(([s, n]) => <Badge key={s}>{s} {n}</Badge>)}</div>
              {r.note && <p className="t-small text-ink-2">{r.note}</p>}
            </Card>
          ))}
        </>
      )}
      <Dialog open={confirm} onOpenChange={setConfirm} title={`${periode(month)} belum selesai`} desc={`Rapor ini baru berisi ${recap?.sessions ?? 0} sesi. Nilai sesi berikutnya bisa Anda kirim lagi lewat Perbarui rapor.`} footer={<><Button variant="secondary" onClick={() => setConfirm(false)}>Tunggu dulu</Button><Button loading={loading} onClick={share}>Bagikan sekarang</Button></>}><span /></Dialog>
    </MobilePage>
  );
}
