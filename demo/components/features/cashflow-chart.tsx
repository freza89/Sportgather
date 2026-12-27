"use client";
import { StatusLegend } from "@/components/ui/extra";
import { cn } from "@/lib/cn";
import { bulanPendek, periode, rupiah, rupiahRingkas } from "@/lib/format";

export interface MonthFlow { period: string; in: number; out: number }

/** Batang berpasangan per bulan. Klik bulan untuk melihat rinciannya. */
export function CashflowChart({ data, selected, onSelect }: { data: MonthFlow[]; selected: string; onSelect: (period: string) => void }) {
  const STEP = 20_000_000;
  const top = Math.max(1, Math.ceil(Math.max(...data.flatMap((d) => [d.in, d.out])) / STEP)) * STEP;
  const ticks = Array.from({ length: top / STEP + 1 }, (_, i) => top - i * STEP);
  return (
    <div className="flex flex-col gap-4">
      <div className="relative h-[220px]">
        <div className="absolute inset-x-0 top-2 bottom-7 flex flex-col justify-between" aria-hidden>
          {ticks.map((t) => <div key={t} className="flex h-0 items-center gap-3"><span className="t-caption w-9 text-right text-ink-2">{t / 1_000_000} jt</span><span className="h-px flex-1 bg-line" /></div>)}
        </div>
        <div className="absolute top-2 right-0 bottom-0 left-12 grid" style={{ gridTemplateColumns: `repeat(${data.length}, 1fr)` }}>
          {data.map((d) => (
            <button key={d.period} type="button" aria-pressed={d.period === selected} aria-label={`${periode(d.period)}: masuk ${rupiah(d.in)}, keluar ${rupiah(d.out)}`} onClick={() => onSelect(d.period)} className="group relative flex flex-col rounded-icon">
              <span className={cn("absolute inset-x-1 -top-2 bottom-0 rounded-icon", d.period === selected ? "bg-brand-tint" : "group-hover:bg-canvas")} aria-hidden />
              <span className="relative flex flex-1 items-end justify-center gap-0.5">
                <span className="w-6 rounded-t-[4px] bg-brand" style={{ height: `${(d.in / top) * 100}%` }} />
                <span className="w-6 rounded-t-[4px] bg-navy-700" style={{ height: `${(d.out / top) * 100}%` }} />
              </span>
              <span className={cn("relative flex h-7 items-center justify-center", d.period === selected ? "t-caption-bold text-brand-dark" : "t-caption text-ink-2")}>{bulanPendek(d.period)}</span>
              <span aria-hidden className="t-caption pointer-events-none absolute top-0 left-1/2 z-10 hidden -translate-x-1/2 rounded-icon bg-navy-900 px-3 py-2 text-left whitespace-nowrap text-ink-inv group-hover:block group-focus-visible:block">
                <span className="t-caption-bold block">{periode(d.period)}</span>
                <span className="block">Masuk {rupiahRingkas(d.in)}</span>
                <span className="block">Keluar {rupiahRingkas(d.out)}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <StatusLegend items={[{ className: "bg-brand", label: "Uang masuk" }, { className: "bg-navy-700", label: "Uang keluar" }]} />
    </div>
  );
}
