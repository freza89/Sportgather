"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { IconButton } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { hariTanggal, rentang, tanggalPendek } from "@/lib/format";

/** Batas melihat jadwal ke depan. */
const MAX_WEEKS = 8;

export function WeekStrip({ week, offset, onMove, day, onDay, busy, today }: { today: string; week: string[]; offset: number; onMove: (n: number) => void; day: string | null; onDay: (d: string | null) => void; busy: (d: string) => boolean }) {
  return (
    <>
      <div className="flex shrink-0 items-center justify-between">
        <IconButton label="Minggu sebelumnya" className="hover:bg-line disabled:opacity-40" disabled={offset === 0} onClick={() => onMove(-1)}><ChevronLeft size={18} strokeWidth={1.75} aria-hidden /></IconButton>
        <p className="t-h3" aria-live="polite">{rentang(week[0], week[6])}</p>
        <IconButton label="Minggu berikutnya" className="hover:bg-line disabled:opacity-40" disabled={offset >= MAX_WEEKS} onClick={() => onMove(1)}><ChevronRight size={18} strokeWidth={1.75} aria-hidden /></IconButton>
      </div>
      <div className="grid shrink-0 grid-cols-7 gap-1.5" role="group" aria-label="Pilih hari">
        {week.map((d) => {
          const { hari, tgl } = hariTanggal(d);
          const on = day === d;
          const active = busy(d);
          return (
            <button key={d} type="button" aria-pressed={on} aria-label={`${tanggalPendek(d)}${active ? ", ada kegiatan" : ""}`} onClick={() => onDay(on ? null : d)} className={cn("flex h-[70px] flex-col items-center justify-center gap-0.5 rounded-control border", on ? "border-brand bg-brand text-ink-inv" : d === today ? "border-brand bg-surface" : "border-line bg-surface")}>
              <span className={cn("t-caption", !on && "text-ink-2")}>{hari}</span><span className="t-h3">{tgl}</span>
              <span className={cn("size-[5px] rounded-full", active ? (on ? "bg-surface" : "bg-brand") : "bg-line")} />
            </button>
          );
        })}
      </div>
    </>
  );
}
