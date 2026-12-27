import { Badge, Card } from "@/components/ui/display";
import { tanggalPendek } from "@/lib/format";
import { averageScore } from "@/lib/rapor";
import type { SessionScore } from "@/store/types";

/** Nilai tiap sesi latihan. Catatan per sesi hanya untuk pelatih. */
export function SessionScores({ rows, showNote = false }: { rows: SessionScore[]; showNote?: boolean }) {
  return rows.map((r) => (
    <Card key={r.sessionId} className="flex shrink-0 flex-col gap-2 p-4">
      <div className="flex items-center justify-between"><p className="t-medium">{tanggalPendek(r.date)}</p><span className="t-caption-bold text-ink-2">Rata-rata {averageScore(r)}</span></div>
      <div className="flex flex-wrap gap-1.5">{Object.entries(r.scores).map(([s, n]) => <Badge key={s}>{s} {n}</Badge>)}</div>
      {showNote && r.note && <p className="t-small text-ink-2">{r.note}</p>}
    </Card>
  ));
}
