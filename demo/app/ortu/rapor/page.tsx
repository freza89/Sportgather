"use client";
import { Star } from "lucide-react";
import { useState } from "react";
import { MobilePage } from "@/components/shell/mobile-shell";
import { Avatar, Card, EmptyState } from "@/components/ui/display";
import { Chip } from "@/components/ui/nav";
import { cn } from "@/lib/cn";
import { namaDepan, periode } from "@/lib/format";
import { averageScore } from "@/lib/rapor";
import { useView } from "@/store/view";

export default function RaporPage() {
  const v = useView();
  const child = v.kids.find((k) => k.id === v.activeChildId) ?? v.kids[0];
  const [period, setPeriod] = useState<string | null>(null);
  const reports = v.assessments.filter((a) => a.playerId === child?.id && a.shared).toSorted((a, b) => b.period.localeCompare(a.period));
  const a = reports.find((r) => r.period === period) ?? reports[0];
  const first = child ? namaDepan(child.name) : "";

  return (
    <MobilePage title="Rapor" sub={a ? `${first} · ${periode(a.period)}` : first}>
      {v.kids.length > 1 && <div className="flex shrink-0 gap-2" role="group" aria-label="Pilih anak">{v.kids.map((k) => <Chip key={k.id} active={k.id === child.id} onClick={() => { v.setActiveChild(k.id); setPeriod(null); }}>{namaDepan(k.name)}</Chip>)}</div>}
      {!a || !child ? (
        <Card><EmptyState icon={Star} title="Belum ada rapor" desc="Rapor pertama terbit setelah penilaian pelatih." /></Card>
      ) : (
        <>
          <div className="flex shrink-0 gap-2 overflow-x-auto" role="group" aria-label="Pilih periode">{reports.map((r) => <Chip key={r.period} active={r === a} onClick={() => setPeriod(r.period)}>{periode(r.period, true)}</Chip>)}</div>
          <Card tone="navy" className="flex shrink-0 items-center gap-3 p-4">
            <Avatar initials={child.initials} size={48} />
            <div className="min-w-0 flex-1"><h2 className="t-h3">{child.name}</h2><p className="t-small text-navy-muted">{v.team(child.teamId)?.name} · {v.staffer(a.coachId)?.name}</p></div>
            <div className="text-right"><p className="t-stat">{averageScore(a)}</p><p className="t-caption text-navy-muted">dari 5</p></div>
          </Card>
          <Card className="flex shrink-0 flex-col gap-2.5 p-4">
            {Object.entries(a.scores).map(([aspect, score]) => {
              const up = score > (a.prev[aspect] ?? score);
              return (
                <div key={aspect} className="flex flex-col gap-1.5">
                  <div className="flex justify-between"><span className="t-medium">{aspect}</span><span className={cn("t-caption-bold", up ? "text-success" : "text-ink-2")}>{score}/5{up && <> ▲<span className="sr-only"> naik dari {a.prev[aspect]}</span></>}</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-canvas" aria-hidden><div className="h-full rounded-full bg-brand" style={{ width: `${score * 20}%` }} /></div>
                </div>
              );
            })}
          </Card>
          {a.note && <Card className="flex shrink-0 flex-col gap-1.5 p-4"><p className="t-caption-bold text-ink-2">Catatan pelatih</p><p className="t-body">{a.note}</p></Card>}
        </>
      )}
    </MobilePage>
  );
}
