"use client";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { CreateSessionDialog, HolidayDialog, SessionDrawer } from "@/components/features/session-dialogs";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button, IconButton } from "@/components/ui/button";
import { Badge, EmptyState } from "@/components/ui/display";
import { StatusLegend } from "@/components/ui/extra";
import { Chip } from "@/components/ui/nav";
import { Table } from "@/components/ui/table";
import { sessionBadge } from "@/lib/badges";
import { cn } from "@/lib/cn";
import { hariTanggal, mingguDari, periode, rentang, tambahHari, tanggal, timPendek } from "@/lib/format";
import type { Session } from "@/store/types";
import { byTime, sessionTitle, useView, type View } from "@/store/view";

function color(v: View, x: Session) {
  if (x.type === "holiday") return "bg-danger-bg";
  if (x.status === "cancelled") return "bg-canvas";
  if (x.type === "match") return "bg-warning-bg";
  const t = v.team(x.teamId);
  if (t?.ku === 8) return "bg-cream";
  return t && (t.ku === 10 || t.ku === 14) && t.level === "Development" ? "bg-info-bg" : "bg-brand-tint";
}

function Event({ x, v, small, onOpen }: { x: Session; v: View; small?: boolean; onOpen: () => void }) {
  const t = v.team(x.teamId);
  const title = x.type === "holiday" ? (x.title ?? "Libur") : x.type === "match" ? `${x.title?.split(" vs ")[0] ?? "Tanding"} KU${t?.ku}` : timPendek(t?.name ?? "");
  const sub = x.type === "holiday" ? "Semua tim" : x.type === "match" ? `vs ${x.title?.split(" vs ")[1] ?? ""}` : v.staffer(t?.coachId ?? "")?.name;
  const off = x.status === "cancelled";
  return (
    <button type="button" onClick={onOpen} aria-label={`${sessionTitle(v, x)}, ${tanggal(x.date)} ${x.start ?? ""}${off ? ", dibatalkan" : ""}`} className={cn("w-full rounded-control text-left hover:outline-1 hover:outline-ink-3", color(v, x), small ? "px-2 py-1.5" : "p-2.5")}>
      <span className="t-caption-bold block">{x.start ?? "LIBUR"}{off && " · batal"}</span>
      <span className={cn("block", small ? "t-caption truncate" : "t-medium", off && "text-ink-2 line-through")}>{title}</span>
      {!small && <span className="t-caption block text-ink-2">{sub}</span>}
    </button>
  );
}

function JadwalPage() {
  const v = useView();
  const teamParam = useSearchParams().get("tim");
  const [mode, setMode] = useState<"week" | "month" | "list">("week");
  const [at, setAt] = useState(v.today);
  const [create, setCreate] = useState<{ teamId?: string } | null>(teamParam ? { teamId: teamParam } : null);
  const [holiday, setHoliday] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const week = mingguDari(at);
  const month = at.slice(0, 7);
  const sorted = v.sessions.toSorted(byTime);
  const monthStart = mingguDari(`${month}-01`)[0];
  const monthDays = Array.from({ length: 42 }, (_, i) => tambahHari(monthStart, i)).filter((_, i, a) => i < 35 || a[35].startsWith(month));
  const listed = sorted.filter((x) => x.date.startsWith(month));
  const open = v.sessions.find((x) => x.id === openId);
  const move = (dir: 1 | -1) => setAt(mode === "week" ? tambahHari(at, dir * 7) : dir === 1 ? tambahHari(`${month}-28`, 5).slice(0, 8) + "01" : tambahHari(`${month}-01`, -1).slice(0, 8) + "01");
  const add = () => setCreate({});

  return (
    <>
      <PageHeader title="Jadwal" sub={`${periode(month)} · ${v.teams.length} tim · ${v.club.locations.length} lokasi`}>
        <Button variant="secondary" onClick={() => setHoliday(true)}>Tandai libur</Button>
        <Button onClick={add}>Buat jadwal</Button>
      </PageHeader>
      <div className="flex items-center justify-between">
        <div className="flex gap-2"><Chip active={mode === "week"} onClick={() => setMode("week")}>Minggu</Chip><Chip active={mode === "month"} onClick={() => setMode("month")}>Bulan</Chip><Chip active={mode === "list"} onClick={() => setMode("list")}>Daftar</Chip></div>
        <div className="flex items-center gap-1">
          {at !== v.today && <Button variant="ghost" onClick={() => setAt(v.today)}>Hari ini</Button>}
          <IconButton label="Sebelumnya" className="hover:bg-line" onClick={() => move(-1)}><ChevronLeft size={18} strokeWidth={1.75} aria-hidden /></IconButton>
          <p className="t-h3 min-w-36 text-center" aria-live="polite">{mode === "week" ? rentang(week[0], week[6]) : periode(month)}</p>
          <IconButton label="Berikutnya" className="hover:bg-line" onClick={() => move(1)}><ChevronRight size={18} strokeWidth={1.75} aria-hidden /></IconButton>
        </div>
      </div>
      {v.sessions.length === 0 ? (
        <div className="rounded-card border border-line bg-surface"><EmptyState icon={Calendar} title="Belum ada jadwal" desc="Buat sesi latihan pertama. Orang tua dan pelatih langsung diberi tahu."><Button onClick={add}>Buat jadwal</Button></EmptyState></div>
      ) : mode === "list" ? (
        <Table caption="Daftar sesi" rows={listed} rowKey={(x) => x.id} onRowClick={(x) => setOpenId(x.id)} empty={<EmptyState icon={Calendar} title="Tidak ada sesi di bulan ini" />} columns={[
          { key: "d", header: "Tanggal", cell: (x) => tanggal(x.date) },
          { key: "j", header: "Jam", cell: (x) => (x.start ? `${x.start}–${x.end}` : "–") },
          { key: "s", header: "Sesi", cell: (x) => <button type="button" className="t-medium text-left hover:underline" onClick={() => setOpenId(x.id)}>{sessionTitle(v, x)}</button> },
          { key: "l", header: "Lokasi", cell: (x) => v.location(x.locationId)?.name ?? "–" },
          { key: "b", header: "Status", cell: (x) => { if (x.type === "holiday") return <Badge tone="danger">Libur</Badge>; const b = sessionBadge(x, v.attendance.filter((a) => a.sessionId === x.id && a.status === "H").length, false); return <Badge tone={b[0]}>{b[1]}</Badge>; } },
        ]} />
      ) : (
        <div className="grid grid-cols-7 overflow-hidden rounded-card border border-line bg-surface">
          {(mode === "week" ? week : monthDays).map((d, i) => {
            const { hari, tgl } = hariTanggal(d);
            const items = sorted.filter((x) => x.date === d);
            return (
              <div key={d} className={cn("flex min-w-0 flex-col gap-2 border-line p-2.5", i % 7 > 0 && "border-l", i >= 7 && "border-t", mode === "week" ? "min-h-[440px]" : "min-h-28", mode === "month" && !d.startsWith(month) && "bg-canvas")}>
                <p className={cn("t-caption-bold", d === v.today ? "text-brand-dark" : "text-ink-2")}>{mode === "week" || i < 7 ? `${hari} ` : ""}{tgl}{d === v.today && <span className="sr-only"> (hari ini)</span>}</p>
                {items.map((x) => <Event key={x.id} x={x} v={v} small={mode === "month"} onOpen={() => setOpenId(x.id)} />)}
              </div>
            );
          })}
        </div>
      )}
      <StatusLegend items={[{ className: "bg-brand-tint", label: "Latihan rutin" }, { className: "bg-info-bg", label: "Latihan KU10 & KU14 Dev" }, { className: "bg-cream", label: "Latihan KU8" }, { className: "bg-warning-bg", label: "Pertandingan" }, { className: "bg-danger-bg", label: "Libur" }]} />
      {create && <CreateSessionDialog teamId={create.teamId} onClose={(d) => { setCreate(null); if (d) setAt(d); }} />}
      {holiday && <HolidayDialog onClose={() => setHoliday(false)} />}
      {open && <SessionDrawer key={open.id} session={open} onClose={() => setOpenId(null)} />}
    </>
  );
}

export default function Page() {
  return <Suspense><JadwalPage /></Suspense>;
}
