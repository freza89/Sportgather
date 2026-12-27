"use client";
import { Calendar, MapPin, MessageSquare, Star } from "lucide-react";
import { MobilePage } from "@/components/shell/mobile-shell";
import { NotificationBell } from "@/components/shell/notifications";
import { ButtonLink } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState } from "@/components/ui/display";
import { IconBox, RowCard } from "@/components/ui/extra";
import { bulanPendek, hariTanggal, persen, tanggalPanjang, tanggalPendek } from "@/lib/format";
import { presentPlayers, sessionsToScore } from "@/lib/rapor";
import { attendanceRate } from "@/lib/stats";
import { byTime, sessionTitle, useView } from "@/store/view";

export default function BerandaPelatih() {
  const v = useView();
  const coach = v.staffer(v.demoUsers.coach) ?? { name: "Coach Andi" };
  const mine = new Set(v.coachTeams.map((t) => t.id));
  const upcoming = v.sessions.filter((x) => x.date >= v.today && ((x.teamId && mine.has(x.teamId)) || x.type === "holiday")).toSorted(byTime);
  const hero = upcoming.find((x) => x.type !== "holiday" && x.status !== "cancelled" && x.status !== "done") ?? upcoming.find((x) => x.status === "done");
  const week = upcoming.filter((x) => x !== hero && x.status !== "done");
  const team = v.team(hero?.teamId);
  const c = hero ? v.rsvpCount(hero.id) : null;
  const replies = hero ? v.rsvp.filter((r) => r.sessionId === hero.id && r.status !== "yes") : [];
  const players = [...new Set(v.coachTeams.flatMap((t) => v.members(t.id)))];
  const month = v.sessions.filter((x) => x.teamId && mine.has(x.teamId) && x.date.startsWith(v.period) && x.status !== "cancelled").length;
  const stats: [string, string | number][] = [["Tim diampu", mine.size], ["Pemain", players.length], [`Sesi terjadwal ${bulanPendek(v.period)}`, month], ["Rata-rata kehadiran", players.length ? persen(attendanceRate(players)) : "–"]];
  const queued = hero && v.pendingSync.includes(hero.id);

  return (
    <MobilePage title={`Halo, ${coach.name}`} sub={tanggalPanjang(v.today)} action={<NotificationBell role="coach" />}>
      {!hero || !c ? (
        <Card><EmptyState icon={Calendar} title="Belum ada sesi" desc="Jadwal dari admin akan muncul di sini." /></Card>
      ) : (
        <Card tone="navy" className="flex shrink-0 flex-col gap-2.5 p-4">
          <div className="flex items-center gap-2">
            <Badge tone="green">{hero.status === "done" ? "Selesai" : hero.date === v.today ? "Sesi berikutnya" : tanggalPendek(hero.date)}</Badge>
            <span className="t-caption-bold text-navy-muted">{hero.start} – {hero.end}</span>
          </div>
          <h2 className="t-h1">{hero.type === "match" ? hero.title : team?.name}</h2>
          <p className="t-small flex items-center gap-2 text-navy-muted"><MapPin size={16} strokeWidth={1.75} aria-hidden /> {v.location(hero.locationId)?.name}</p>
          <dl className="grid grid-cols-3 gap-2">
            {([["Hadir", c.yes], ["Izin", c.excused + c.sick], ["Belum jawab", c.pending]] as const).map(([label, n]) => (
              <div key={label} className="flex flex-col-reverse items-center rounded-control bg-navy-700 py-2.5"><dt className="t-caption text-navy-muted">{label}</dt><dd className="t-h2">{n}</dd></div>
            ))}
          </dl>
          <ButtonLink href={`/pelatih/absensi/${hero.id}`} block>{hero.status === "done" ? "Lihat absensi" : queued ? "Absensi menunggu sinkron" : "Mulai absensi"}</ButtonLink>
        </Card>
      )}

      {sessionsToScore(v).map((x) => <RowCard key={x.id} href={`/pelatih/penilaian/sesi/?id=${x.id}`} lead={<IconBox icon={Star} />} title={`Nilai ${v.team(x.teamId)?.name}`} sub={`${tanggalPendek(x.date)} · ${presentPlayers(v, x.id).length} pemain hadir, belum dinilai`} />)}

      {mine.size > 0 && <dl className="grid shrink-0 grid-cols-2 gap-2.5">{stats.map(([label, n]) => <div key={label} className="flex flex-col-reverse rounded-card border border-line bg-surface p-3.5"><dt className="t-caption text-ink-2">{label}</dt><dd className="t-h1">{n}</dd></div>)}</dl>}

      {replies.length > 0 && (
        <>
          <h2 className="t-h3">RSVP orang tua</h2>
          <Card className="flex shrink-0 flex-col gap-2.5 p-4">
            {replies.map((r) => {
              const p = v.player(r.playerId);
              return p && (
                <div key={r.playerId} className="flex items-center gap-2.5">
                  <Avatar initials={p.initials} photo={p.photo} />
                  <span className="t-medium flex-1">{p.name}</span>
                  <Badge tone={r.status === "pending" ? "neutral" : "warning"}>{r.status === "pending" ? "Belum menjawab" : `${r.status === "sick" ? "Sakit" : "Izin"}${r.reason ? ` · ${r.reason.toLowerCase()}` : ""}`}</Badge>
                </div>
              );
            })}
          </Card>
        </>
      )}

      {week.length > 0 && <h2 className="t-h3">Minggu ini</h2>}
      {week.map((x) => {
        const n = v.rsvpCount(x.id);
        const d = hariTanggal(x.date);
        const off = x.type === "holiday" || x.status === "cancelled";
        const title = `${d.hari} ${d.tgl} · ${x.type === "training" ? v.team(x.teamId)?.name : sessionTitle(v, x)}`;
        return off ? (
          <div key={x.id} className="opacity-80"><RowCard lead={<IconBox icon={Calendar} tone="danger" />} title={title} sub={x.status === "cancelled" ? "Dibatalkan" : "Semua tim libur"} /></div>
        ) : (
          <RowCard key={x.id} href={`/pelatih/absensi/${x.id}`} lead={<IconBox icon={Calendar} />} title={title}
            sub={<>{x.start} · {v.location(x.locationId)?.name}<span className="block">Hadir {n.yes} · Izin {n.excused + n.sick} · Belum jawab {n.pending}</span></>} />
        );
      })}
      {mine.size > 0 && <RowCard href="/pelatih/pesan" lead={<IconBox icon={MessageSquare} />} title="Kirim info ke orang tua" sub="Per tim atau pemain pilihan" />}
    </MobilePage>
  );
}
