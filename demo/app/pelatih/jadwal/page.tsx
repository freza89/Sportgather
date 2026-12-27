"use client";
import { Calendar, MapPin } from "lucide-react";
import { useState } from "react";
import { WeekStrip } from "@/components/features/week-strip";
import { MobilePage } from "@/components/shell/mobile-shell";
import { ButtonLink } from "@/components/ui/button";
import { Badge, Card, EmptyState } from "@/components/ui/display";
import { Tabs } from "@/components/ui/nav";
import { sessionBadge } from "@/lib/badges";
import { mingguDari, tambahHari, tanggalPendek } from "@/lib/format";
import { presentPlayers } from "@/lib/rapor";
import { byTime, sessionTitle, useView } from "@/store/view";

export default function JadwalPelatih() {
  const v = useView();
  const [scope, setScope] = useState<"mine" | "all">("mine");
  const [offset, setOffset] = useState(0);
  const [day, setDay] = useState<string | null>(null);
  const teams = new Set(v.coachTeams.map((t) => t.id));
  const isMine = (id: string | null) => !!id && teams.has(id);
  const week = mingguDari(tambahHari(v.today, offset * 7));
  const all = v.sessions.filter((x) => scope === "all" || x.type === "holiday" || isMine(x.teamId)).toSorted(byTime);
  const shown = all.filter((x) => (day ? x.date === day : week.includes(x.date)));
  return (
    <MobilePage title="Jadwal latihan">
      <div className="shrink-0"><Tabs label="Jadwal" value={scope} onChange={setScope} tabs={[{ value: "mine", label: "Jadwal saya" }, { value: "all", label: "Semua tim" }]} /></div>
      <WeekStrip today={v.today} week={week} offset={offset} onMove={(n) => { setOffset(offset + n); setDay(null); }} day={day} onDay={setDay} busy={(d) => all.some((x) => x.date === d && x.type !== "holiday" && x.status !== "cancelled")} />
      {shown.length === 0 && <Card className="shrink-0"><EmptyState icon={Calendar} title={day ? "Tidak ada kegiatan di hari ini" : "Belum ada jadwal di minggu ini"} desc="Jadwal dibuat oleh admin." /></Card>}
      {shown.map((x) => {
        const holiday = x.type === "holiday";
        const present = presentPlayers(v, x.id).length;
        const n = v.rsvpCount(x.id);
        const badge = holiday ? (["danger", "Libur"] as const) : sessionBadge(x, present, v.pendingSync.includes(x.id));
        const scored = v.sessionScores.some((r) => r.sessionId === x.id);
        return (
          <Card key={x.id} className="flex shrink-0 flex-col gap-2.5 p-4">
            <div className="flex items-center justify-between gap-2"><p className="t-caption-bold text-ink-2">{tanggalPendek(x.date)}{x.start && ` · ${x.start}–${x.end}`}</p><Badge tone={badge[0]}>{badge[1]}</Badge></div>
            <h2 className="t-h3">{sessionTitle(v, x)}</h2>
            {!holiday && <p className="t-small flex items-center gap-2 text-ink-2"><MapPin size={16} strokeWidth={1.75} aria-hidden /> {v.location(x.locationId)?.name}{!isMine(x.teamId) && ` · ${v.staffer(v.team(x.teamId)?.coachId ?? "")?.name}`}</p>}
            {!holiday && x.status !== "cancelled" && isMine(x.teamId) && (
              <>
                {present === 0 && <p className="t-caption text-ink-2">Hadir {n.yes} · Izin {n.excused + n.sick} · Belum jawab {n.pending}</p>}
                <div className="flex gap-2"><ButtonLink variant="secondary" className="flex-1" href={`/pelatih/absensi/${x.id}`}>{present ? "Lihat absensi" : x.date > v.today ? "Lihat RSVP" : "Isi absensi"}</ButtonLink>{present > 0 && <ButtonLink className="flex-1" href={`/pelatih/penilaian/sesi/?id=${x.id}`}>{scored ? "Ubah nilai" : "Nilai pemain"}</ButtonLink>}</div>
              </>
            )}
          </Card>
        );
      })}
    </MobilePage>
  );
}
