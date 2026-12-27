"use client";
import { WifiOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MobilePage } from "@/components/shell/mobile-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Avatar, Card, EmptyState, Note } from "@/components/ui/display";
import { Chip } from "@/components/ui/nav";
import { cn } from "@/lib/cn";
import { tanggalPendek } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { saveAttendance, type Marks } from "@/store/actions/schedule";
import { toast } from "@/store/toast";
import type { Attendance } from "@/store/types";
import { useView } from "@/store/view";

const OPTIONS: { value: Attendance["status"]; label: string; on: string }[] = [
  { value: "H", label: "Hadir", on: "bg-brand text-ink-inv" },
  { value: "I", label: "Izin", on: "bg-warning text-ink-inv" },
  { value: "S", label: "Sakit", on: "bg-info text-ink-inv" },
  { value: "A", label: "Tanpa keterangan", on: "bg-danger text-ink-inv" },
];
const FROM_RSVP = { yes: "H", excused: "I", sick: "S" } as const;
const RSVP_TEXT = { yes: undefined, excused: "RSVP: izin", sick: "RSVP: sakit", pending: "Belum menjawab RSVP" };

export function AttendanceScreen({ sessionId }: { sessionId: string }) {
  const v = useView();
  const router = useRouter();
  const session = v.sessions.find((x) => x.id === sessionId);
  const members = session?.teamId ? v.members(session.teamId) : [];
  const reply = (id: string) => v.rsvp.find((r) => r.sessionId === sessionId && r.playerId === id)?.status ?? "pending";
  const [marks, setMarks] = useState<Marks>(() => {
    const init: Marks = {};
    for (const p of members) {
      const saved = v.attendance.find((a) => a.sessionId === sessionId && a.playerId === p.id);
      const r = reply(p.id);
      if (saved) init[p.id] = saved.status;
      else if (r !== "pending") init[p.id] = FROM_RSVP[r];
    }
    return init;
  });
  const [todo, setTodo] = useState(false);
  const { loading, run } = useServerAction();
  const team = v.team(session?.teamId);

  if (!session || !team) {
    return <MobilePage title="Absensi" back="/pelatih"><Card><EmptyState title="Sesi tidak ditemukan"><ButtonLink href="/pelatih">Ke beranda</ButtonLink></EmptyState></Card></MobilePage>;
  }
  const left = members.filter((p) => !marks[p.id]);
  const filled = members.length - left.length;
  const queued = v.pendingSync.includes(sessionId);
  const future = session.date > v.today;
  const save = () => run(() => {
    const offline = saveAttendance(sessionId, marks);
    toast(offline ? "Absensi disimpan di HP, menunggu sinkron" : "Absensi terkirim", { tone: offline ? "warning" : "success" });
    router.push("/pelatih");
  });

  return (
    <MobilePage
      title={`Absensi ${team.name}`}
      sub={`${tanggalPendek(session.date)} · ${session.start}`}
      back="/pelatih"
      footer={
        <div className="flex flex-col gap-2">
          {left.length > 0 && !future && <p className="t-caption text-center text-ink-2">{left.length} pemain belum ditandai</p>}
          <Button block loading={loading} disabled={left.length > 0 || future || session.status === "cancelled"} onClick={save}>
            {session.status === "done" ? "Perbarui absensi" : "Simpan absensi"} ({filled}/{members.length})
          </Button>
        </div>
      }
    >
      {v.offlineMode && <Note tone="warning" icon={WifiOff}>Tidak ada sinyal. Absensi disimpan di HP dan terkirim otomatis saat online.</Note>}
      {queued && <Note tone="warning">Menunggu sinkron. Absensi ini terkirim begitu sinyal kembali.</Note>}
      {v.attendance.some((a) => a.sessionId === sessionId && a.status === "H") && <ButtonLink block variant="secondary" className="shrink-0" href={`/pelatih/penilaian/sesi/?id=${sessionId}`}>{v.sessionScores.some((r) => r.sessionId === sessionId) ? "Ubah nilai pemain" : "Nilai pemain yang hadir"}</ButtonLink>}
      {future && <Note>Absensi baru bisa disimpan pada hari latihan. Di bawah ini jawaban RSVP sementara.</Note>}
      <div className="flex items-center gap-2">
        <Chip active={!todo} onClick={() => setTodo(false)}>Semua ({members.length})</Chip>
        <Chip active={todo} onClick={() => setTodo(true)}>Belum ({left.length})</Chip>
        <button type="button" className="t-caption-bold ml-auto h-10 px-1 text-brand-dark" onClick={() => setMarks(Object.fromEntries(members.map((p) => [p.id, "H" as const])))}>Semua hadir</button>
      </div>
      {todo && left.length === 0 && <Card><EmptyState title="Semua pemain sudah ditandai" /></Card>}
      {(todo ? left : members).map((p) => (
        <Card key={p.id} role="group" aria-label={p.name} className="flex shrink-0 items-center gap-2.5 px-3 py-2">
          <Avatar initials={p.initials} photo={p.photo} size={36} />
          <span className="min-w-0 flex-1"><span className="t-medium block truncate">{p.name}</span>{RSVP_TEXT[reply(p.id)] && <span className="t-caption text-ink-2">{RSVP_TEXT[reply(p.id)]}</span>}</span>
          <span className="-mr-1.5 flex">
            {OPTIONS.map((o) => {
              const on = marks[p.id] === o.value;
              return (
                <button key={o.value} type="button" aria-label={o.label} aria-pressed={on} onClick={() => setMarks({ ...marks, [p.id]: o.value })} className="flex h-11 w-[31px] items-center justify-center">
                  <span className={cn("t-caption-bold flex h-7 w-[27px] items-center justify-center rounded-icon", on ? o.on : "bg-canvas text-ink-2")}>{o.value}</span>
                </button>
              );
            })}
          </span>
        </Card>
      ))}
    </MobilePage>
  );
}
