import { Card } from "@/components/ui/display";
import { cn } from "@/lib/cn";
import { nilai } from "@/lib/rapor";

/** Batang nilai per aspek, dengan tanda bila naik dari bulan sebelumnya. */
export function SkillBars({ scores, prev }: { scores: Record<string, number>; prev: Record<string, number> }) {
  return (
    <Card className="flex shrink-0 flex-col gap-2.5 p-4">
      {Object.entries(scores).map(([aspect, score]) => {
        const up = score > (prev[aspect] ?? score);
        return (
          <div key={aspect} className="flex flex-col gap-1.5">
            <div className="flex justify-between"><span className="t-medium">{aspect}</span><span className={cn("t-caption-bold", up ? "text-success" : "text-ink-2")}>{nilai(score)}/5{up && <> ▲<span className="sr-only"> naik dari {nilai(prev[aspect])}</span></>}</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-canvas" aria-hidden><div className="h-full rounded-full bg-brand" style={{ width: `${score * 20}%` }} /></div>
          </div>
        );
      })}
    </Card>
  );
}
