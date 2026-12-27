"use client";
import { useRouter } from "next/navigation";
import { MobilePage } from "@/components/shell/mobile-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Avatar, Card, EmptyState } from "@/components/ui/display";
import { Textarea } from "@/components/ui/form";
import { cn } from "@/lib/cn";
import { periode } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { useDemo } from "@/store";
import { saveAssessment } from "@/store/actions/comms";
import { toast } from "@/store/toast";
import { useView } from "@/store/view";

interface Draft { scores: Record<string, number>; note: string }

export function AssessmentScreen({ playerId }: { playerId: string }) {
  const v = useView();
  const router = useRouter();
  const { loading, run } = useServerAction();
  const p = v.player(playerId);
  const team = v.coachTeams.find((t) => v.members(t.id).some((m) => m.id === playerId));
  if (!p || !team) return <MobilePage title="Penilaian skill" back="/pelatih/tim"><Card><EmptyState title={v.coachTeams.length ? "Pemain tidak ada di tim Anda" : "Belum ada pemain untuk dinilai"}><ButtonLink href="/pelatih/tim">Lihat tim saya</ButtonLink></EmptyState></Card></MobilePage>;

  const key = `nilai-${playerId}`;
  const mine = v.assessments.filter((a) => a.playerId === playerId).toSorted((a, b) => b.period.localeCompare(a.period));
  const now = mine.find((a) => a.period === v.period);
  const before = mine.find((a) => a.period < v.period)?.scores ?? {};
  const d = (v.drafts[key] as Draft | undefined) ?? { scores: now?.scores ?? before, note: now?.note ?? "" };
  const set = (c: Partial<Draft>) => useDemo.getState().setDraft(key, { ...d, ...c });
  const members = v.members(team.id);
  const at = members.findIndex((m) => m.id === playerId);
  const next = members[(at + 1) % members.length];
  const left = v.skillAspects.filter((s) => !d.scores[s]);
  const save = () => run(() => {
    saveAssessment(playerId, d.scores, before, d.note.trim());
    v.setDraft(key, undefined);
    toast(`Rapor ${p.name} dibagikan ke orang tua`);
    if (next.id !== playerId) router.push(`/pelatih/penilaian/${next.id}`);
  });
  const change = (s: string) => {
    const [a, b] = [d.scores[s], before[s]];
    if (!a || !b) return a ? <span className="text-ink-2">penilaian pertama</span> : null;
    return a > b ? <span className="t-caption-bold text-success">▲ naik dari {b}</span> : a < b ? <span className="text-warning">▼ turun dari {b}</span> : <span className="text-ink-2">sama</span>;
  };
  return (
    <MobilePage title="Penilaian skill" sub={`${p.name} · ${periode(v.period, true)}`} back="/pelatih/tim" footer={<div className="flex flex-col gap-2">{left.length > 0 && <p className="t-caption text-center text-ink-2">{left.length} aspek belum dinilai</p>}<Button block loading={loading} disabled={left.length > 0} onClick={save}>Simpan & bagikan ke orang tua</Button></div>}>
      <Card className="flex shrink-0 items-center gap-2.5 p-3"><Avatar initials={p.initials} photo={p.photo} size={40} /><span className="flex-1"><span className="t-medium block">{p.name}</span><span className="t-caption text-ink-2">Pemain {at + 1} dari {members.length}{now ? " · sudah dibagikan" : ""}</span></span>{next.id !== playerId && <ButtonLink variant="ghost" className="px-2" href={`/pelatih/penilaian/${next.id}`}>Berikutnya ›</ButtonLink>}</Card>
      <Card className="flex shrink-0 flex-col gap-3 p-4">
        {v.skillAspects.map((s) => (
          <fieldset key={s} className="flex flex-col gap-1.5">
            <legend className="sr-only">{s}</legend>
            <div className="flex justify-between"><span className="t-medium" aria-hidden>{s}</span><span className="t-caption">{change(s)}</span></div>
            <div className="grid grid-cols-5 gap-2">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-label={`${s} ${n}`} aria-pressed={d.scores[s] === n} onClick={() => set({ scores: { ...d.scores, [s]: n } })} className={cn("t-caption-bold h-10 rounded-control border", d.scores[s] === n ? "border-brand bg-brand text-ink-inv" : "border-line bg-canvas text-ink-2")}>{n}</button>)}</div>
          </fieldset>
        ))}
      </Card>
      <div className="shrink-0"><Textarea label="Catatan pelatih" rows={3} value={d.note} hint="Draf tersimpan otomatis" onChange={(e) => set({ note: e.target.value })} /></div>
    </MobilePage>
  );
}
