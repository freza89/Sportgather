"use client";
import { Calendar, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { useState } from "react";
import { RsvpButtons } from "@/components/features/rsvp-buttons";
import { MobilePage } from "@/components/shell/mobile-shell";
import { Button, IconButton } from "@/components/ui/button";
import { Badge, Card, EmptyState } from "@/components/ui/display";
import { Chip } from "@/components/ui/nav";
import { RSVP_BADGE, type BadgeDef } from "@/lib/badges";
import { cn } from "@/lib/cn";
import { hariTanggal, mingguDari, namaDepan, rentang, tambahHari, tanggalPendek } from "@/lib/format";
import { byTime, sessionTitle, useView } from "@/store/view";

/** Batas melihat jadwal ke depan. */
const MAX_WEEKS = 8;

export default function JadwalOrtu() {
  const v = useView();
  const child = v.kids.find((k) => k.id === v.activeChildId) ?? v.kids[0];
  const [day, setDay] = useState<string | null>(null);
  const [change, setChange] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const week = mingguDari(tambahHari(v.today, offset * 7));
  const move = (n: number) => { setOffset(offset + n); setDay(null); };
  const team = v.team(child?.teamId);
  const mine = v.sessions.filter((x) => (child?.teamId && x.teamId === child.teamId) || x.type === "holiday").toSorted(byTime);
  const shown = mine.filter((x) => (day ? x.date === day : week.includes(x.date) && x.date >= v.today));

  return (
    <MobilePage title="Jadwal" sub={child ? `${namaDepan(child.name)} · ${team?.name ?? "Belum ada tim"}` : undefined}>
      {v.kids.length > 1 && <div className="flex shrink-0 gap-2">{v.kids.map((k) => <Chip key={k.id} active={k.id === child.id} onClick={() => v.setActiveChild(k.id)}>{namaDepan(k.name)}</Chip>)}</div>}
      <div className="flex shrink-0 items-center justify-between">
        <IconButton label="Minggu sebelumnya" className="hover:bg-line disabled:opacity-40" disabled={offset === 0} onClick={() => move(-1)}><ChevronLeft size={18} strokeWidth={1.75} aria-hidden /></IconButton>
        <p className="t-h3" aria-live="polite">{rentang(week[0], week[6])}</p>
        <IconButton label="Minggu berikutnya" className="hover:bg-line disabled:opacity-40" disabled={offset >= MAX_WEEKS} onClick={() => move(1)}><ChevronRight size={18} strokeWidth={1.75} aria-hidden /></IconButton>
      </div>
      <div className="grid shrink-0 grid-cols-7 gap-1.5" role="group" aria-label="Pilih hari">
        {week.map((d) => {
          const { hari, tgl } = hariTanggal(d);
          const on = day === d;
          const busy = mine.some((x) => x.date === d && x.type !== "holiday" && x.status !== "cancelled");
          return (
            <button key={d} type="button" aria-pressed={on} aria-label={`${tanggalPendek(d)}${busy ? ", ada kegiatan" : ""}`} onClick={() => setDay(on ? null : d)} className={cn("flex h-[70px] flex-col items-center justify-center gap-0.5 rounded-control border", on ? "border-brand bg-brand text-ink-inv" : d === v.today ? "border-brand bg-surface" : "border-line bg-surface")}>
              <span className={cn("t-caption", !on && "text-ink-2")}>{hari}</span><span className="t-h3">{tgl}</span>
              <span className={cn("size-[5px] rounded-full", busy ? (on ? "bg-surface" : "bg-brand") : "bg-line")} />
            </button>
          );
        })}
      </div>
      {shown.length === 0 && <Card><EmptyState icon={Calendar} title={day ? "Tidak ada kegiatan di hari ini" : "Belum ada jadwal di minggu ini"} desc={day ? undefined : team ? `Jadwal rutin ${team.name}: ${team.slots.join(" & ")}. Tanggal pastinya muncul setelah admin membuatnya.` : "Jadwal muncul setelah admin membuatnya."}>{day && <Button variant="secondary" onClick={() => setDay(null)}>Lihat semua jadwal</Button>}</EmptyState></Card>}
      {child && shown.map((x) => {
        const status = v.rsvp.find((r) => r.sessionId === x.id && r.playerId === child.id)?.status ?? "pending";
        const loc = v.location(x.locationId);
        const badge: BadgeDef = x.type === "holiday" ? ["danger", "Libur"] : x.status === "cancelled" ? ["neutral", "Dibatalkan"] : x.status === "done" ? ["success", "Selesai"] : RSVP_BADGE[status];
        const open = x.status === "scheduled" && x.type !== "holiday" && x.date >= v.today;
        return (
          <Card key={x.id} className="flex shrink-0 flex-col gap-2.5 p-4">
            <div className="flex items-center justify-between gap-2"><p className="t-caption-bold text-ink-2">{tanggalPendek(x.date)}{x.start && ` · ${x.start}`}</p><Badge tone={badge[0]}>{badge[1]}</Badge></div>
            <h2 className="t-h3">{x.type === "holiday" ? "Libur latihan" : sessionTitle(v, x)}</h2>
            {loc ? (
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${loc.name} ${v.club.city}`)}`} target="_blank" rel="noreferrer" className="t-small inline-flex min-h-6 items-center gap-2 self-start text-ink-2 hover:underline"><MapPin size={16} strokeWidth={1.75} aria-hidden />{loc.name}<span className="sr-only">, buka di Google Maps</span></a>
            ) : (
              <p className="t-small text-ink-2">{x.title}</p>
            )}
            {open && (status === "pending" || change === x.id) && <RsvpButtons key={status} session={x} playerId={child.id} childName={namaDepan(child.name)} current={status} withSick />}
            {open && status !== "pending" && change !== x.id && <Button variant="ghost" className="-ml-3 self-start px-3" onClick={() => setChange(x.id)}>Ubah jawaban</Button>}
          </Card>
        );
      })}
    </MobilePage>
  );
}
