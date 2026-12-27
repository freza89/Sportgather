"use client";
import { Star } from "lucide-react";
import { useState } from "react";
import { SessionScores } from "@/components/features/session-scores";
import { SkillBars } from "@/components/features/skill-bars";
import { Avatar, Card, EmptyState, Note } from "@/components/ui/display";
import { Chip } from "@/components/ui/nav";
import { periode } from "@/lib/format";
import { averageScore, monthlyRecap, trend } from "@/lib/rapor";
import type { Player } from "@/store/types";
import type { View } from "@/store/view";

/** Rapor bulanan yang sudah dibagikan pelatih, dan nilai tiap sesi latihan di bulan itu. */
export function ReportCard({ v, child }: { v: View; child?: Player }) {
  const [period, setPeriod] = useState<string | null>(null);
  const reports = v.assessments.filter((a) => a.playerId === child?.id && a.shared).toSorted((a, b) => b.period.localeCompare(a.period));
  // Nilai yang masih antre di HP pelatih belum sampai ke orang tua.
  const sent = { ...v, sessionScores: v.sessionScores.filter((r) => r.playerId === child?.id && !v.pendingScores.includes(r.sessionId)) };
  const months = [...new Set([...reports.map((r) => r.period), ...sent.sessionScores.map((r) => r.date.slice(0, 7))])].sort().reverse();
  if (!child || !months.length) return <Card><EmptyState icon={Star} title="Belum ada nilai" desc="Pelatih menilai setiap sesi latihan, lalu membagikan rekapnya tiap bulan." /></Card>;
  const month = period && months.includes(period) ? period : months[0];
  const a = reports.find((r) => r.period === month);
  const before = a && reports[reports.indexOf(a) + 1];
  const change = before && trend(a.scores, before.scores);
  const recap = monthlyRecap(sent, child.id, month);
  return (
    <>
      <div className="flex shrink-0 gap-2 overflow-x-auto" role="group" aria-label="Pilih periode">{months.map((m) => <Chip key={m} active={m === month} onClick={() => setPeriod(m)}>{periode(m, true)}</Chip>)}</div>
      {a ? (
        <>
          <Card tone="navy" className="flex shrink-0 flex-col gap-3 p-4">
            <div className="flex items-center gap-3">
              <Avatar initials={child.initials} photo={child.photo} size={48} />
              <div className="min-w-0 flex-1"><h2 className="t-h3">{child.name}</h2><p className="t-small text-navy-muted">{v.team(child.teamId)?.name} · {v.staffer(a.coachId)?.name}</p></div>
              <div className="text-right"><p className="t-stat">{averageScore(a)}</p><p className="t-caption text-navy-muted">dari 5</p></div>
            </div>
            {a.sessions && <p className="t-small text-navy-muted">Rata-rata dari {a.sessions} sesi latihan</p>}
            {change && <p className="t-small text-navy-muted">{change} dibanding {periode(before.period)}</p>}
          </Card>
          <SkillBars scores={a.scores} prev={a.prev} />
          {a.note && <Card className="flex shrink-0 flex-col gap-1.5 p-4"><p className="t-caption-bold text-ink-2">Catatan pelatih</p><p className="t-body">{a.note}</p></Card>}
        </>
      ) : <Note>Rapor {periode(month)} belum dibagikan pelatih. Nilai tiap sesi sudah bisa dilihat di bawah.</Note>}
      {recap && <><h2 className="t-h3">Nilai per sesi latihan</h2><SessionScores rows={recap.rows} /></>}
    </>
  );
}
