"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge, Note } from "@/components/ui/display";
import { KV } from "@/components/ui/extra";
import { Input, Select } from "@/components/ui/form";
import { Dialog, Drawer } from "@/components/ui/overlay";
import { tanggal } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { wajib } from "@/lib/validasi";
import { cancelSession, createSession, findConflict, markHoliday, updateSession } from "@/store/actions/schedule";
import { toast } from "@/store/toast";
import type { Session } from "@/store/types";
import { sessionTitle, useView } from "@/store/view";

const dot = (t: string) => t.replace(":", ".");
const colon = (t: string | null) => (t ?? "").replace(".", ":");

export function CreateSessionDialog({ teamId, onClose }: { teamId?: string; onClose: (date?: string) => void }) {
  const v = useView();
  const locations = v.club.locations.filter((l) => !l.inactive);
  const first = v.team(teamId) ?? v.teams[0];
  const [f, setF] = useState({ teamId: first?.id ?? "", type: "training" as "training" | "match", rival: "", locationId: first?.locationId ?? locations[0]?.id ?? "", date: v.today, start: "16:00", end: "17:30", weeks: "1" });
  const [touched, setTouched] = useState(false);
  const { loading, run } = useServerAction();
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const team = v.team(f.teamId);
  const err = { date: !f.date ? "Tanggal wajib diisi" : f.date < v.today ? "Tanggal sudah lewat" : undefined, end: f.end <= f.start ? "Jam selesai harus setelah jam mulai" : undefined, rival: f.type === "match" ? wajib(f.rival, "Nama lawan") : undefined };
  const slot = { teamId: f.teamId, locationId: f.locationId, date: f.date, start: dot(f.start), end: dot(f.end) };
  const conflict = team && !err.date && !err.end ? findConflict(slot) : undefined;
  const submit = () => {
    setTouched(true);
    if (Object.values(err).some(Boolean) || conflict) return;
    void run(() => {
      const n = createSession({ ...slot, type: f.type, title: f.type === "match" ? `Uji tanding vs ${f.rival.trim()}` : undefined, weeks: Number(f.weeks) });
      toast(`Jadwal dibuat, ${n} orang tua diberi tahu`);
      onClose(f.date);
    });
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Buat jadwal" footer={<><Button variant="secondary" onClick={() => onClose()}>Batal</Button><Button loading={loading} disabled={!!conflict || !team || !f.locationId} onClick={submit}>Buat jadwal</Button></>}>
      <div className="flex flex-col gap-4">
        {(!v.teams.length || !locations.length) && <Note tone="warning">Buat tim dan lokasi latihan dulu sebelum menjadwalkan sesi.</Note>}
        <Select label="Tim" value={f.teamId} onChange={set("teamId")}>{v.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>
        <Select label="Jenis" value={f.type} onChange={set("type")}><option value="training">Latihan</option><option value="match">Pertandingan</option></Select>
        {f.type === "match" && <Input label="Lawan" value={f.rival} error={touched ? err.rival : undefined} onChange={set("rival")} />}
        <Select label="Lokasi" value={f.locationId} onChange={set("locationId")}>{locations.map((l) => <option key={l.id} value={l.id}>{l.name} ({l.courts} lapangan)</option>)}</Select>
        <Input label="Tanggal" type="date" min={v.today} value={f.date} error={err.date} onChange={set("date")} />
        <div className="grid grid-cols-2 gap-3"><Input label="Mulai" type="time" value={f.start} onChange={set("start")} /><Input label="Selesai" type="time" value={f.end} error={err.end} onChange={set("end")} /></div>
        <Select label="Ulangi mingguan" value={f.weeks} onChange={set("weeks")}><option value="1">Tidak berulang</option><option value="4">4 minggu</option><option value="8">8 minggu</option></Select>
        {conflict && <Note tone="danger">Bentrok: {conflict}. Pilih jam atau lokasi lain.</Note>}
      </div>
    </Dialog>
  );
}

export function HolidayDialog({ onClose }: { onClose: () => void }) {
  const v = useView();
  const [date, setDate] = useState("");
  const [title, setTitle] = useState("");
  const { loading, run } = useServerAction();
  const hit = v.sessions.filter((x) => x.date === date && x.status === "scheduled");
  const error = date && date < v.today ? "Tanggal sudah lewat" : v.sessions.some((x) => x.type === "holiday" && x.date === date) ? "Tanggal ini sudah ditandai libur" : undefined;
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Tandai libur" footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} disabled={!date || !!error || !title.trim()} onClick={() => run(() => { const n = markHoliday(date, title.trim()); toast(`Libur ditandai, ${n} orang tua diberi tahu`); onClose(); })}>Tandai libur</Button></>}>
      <div className="flex flex-col gap-4">
        <Input label="Tanggal" type="date" min={v.today} value={date} error={error} onChange={(e) => setDate(e.target.value)} />
        <Input label="Keterangan" value={title} placeholder="Contoh: GOR dipakai acara sekolah" onChange={(e) => setTitle(e.target.value)} />
        {hit.length > 0 && <Note tone="warning">{hit.length} sesi di tanggal ini dibatalkan: {hit.map((x) => v.team(x.teamId)?.name).join(", ")}.</Note>}
      </div>
    </Dialog>
  );
}

export function SessionDrawer({ session, onClose }: { session: Session; onClose: () => void }) {
  const v = useView();
  const [f, setF] = useState({ start: colon(session.start), end: colon(session.end), locationId: session.locationId ?? "" });
  const [scope, setScope] = useState<"one" | "all">("one");
  const [cancelling, setCancelling] = useState(false);
  const { loading, run } = useServerAction();
  const c = v.rsvpCount(session.id);
  const editable = session.status === "scheduled" && session.type !== "holiday" && session.date >= v.today;
  const dirty = f.start !== colon(session.start) || f.end !== colon(session.end) || f.locationId !== session.locationId;
  const bad = f.end <= f.start ? "Jam selesai harus setelah jam mulai" : undefined;
  const conflict = dirty && !bad && session.teamId ? findConflict({ teamId: session.teamId, locationId: f.locationId, date: session.date, start: dot(f.start), end: dot(f.end) }, session.id) : undefined;
  const save = () => run(() => { updateSession(session.id, { start: dot(f.start), end: dot(f.end), locationId: f.locationId }, scope === "all"); toast("Jadwal diubah, orang tua diberi tahu"); onClose(); });
  const cancel = () => run(() => { cancelSession(session.id, scope === "all"); toast("Sesi dibatalkan, orang tua diberi tahu", { tone: "info" }); onClose(); });
  return (
    <Drawer open onOpenChange={(o) => !o && onClose()} title={sessionTitle(v, session)} desc={`${tanggal(session.date)}${session.start ? ` · ${session.start}–${session.end}` : ""}`}
      footer={editable && (cancelling ? <><Button variant="secondary" onClick={() => setCancelling(false)}>Jangan batalkan</Button><Button variant="danger" loading={loading} onClick={cancel}>Ya, batalkan sesi</Button></> : <><Button variant="danger" onClick={() => setCancelling(true)}>Batalkan sesi</Button><Button loading={loading} disabled={!dirty || !!bad || !!conflict} onClick={save}>Simpan perubahan</Button></>)}>
      <div className="flex flex-col gap-4">
        {session.status === "cancelled" && <Badge>Dibatalkan</Badge>}
        {session.type === "holiday" ? <Note tone="danger">Semua tim libur di tanggal ini.</Note> : (
          <div className="flex flex-col gap-2.5 rounded-control bg-canvas p-4">
            <KV label="Pelatih">{v.staffer(v.team(session.teamId)?.coachId ?? "")?.name}</KV>
            <KV label="Lokasi">{v.location(session.locationId)?.name}</KV>
            <KV label="RSVP">{c.yes} hadir · {c.excused + c.sick} izin/sakit · {c.pending} belum jawab</KV>
          </div>
        )}
        {editable && (
          <>
            <div className="grid grid-cols-2 gap-3"><Input label="Mulai" type="time" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} /><Input label="Selesai" type="time" value={f.end} error={bad} onChange={(e) => setF({ ...f, end: e.target.value })} /></div>
            <Select label="Lokasi" value={f.locationId} onChange={(e) => setF({ ...f, locationId: e.target.value })}>{v.club.locations.filter((l) => !l.inactive || l.id === session.locationId).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</Select>
            <Select label="Berlaku untuk" value={scope} onChange={(e) => setScope(e.target.value as typeof scope)}><option value="one">Hanya sesi ini</option><option value="all">Semua sesi berikutnya</option></Select>
            {conflict && <Note tone="danger">Bentrok: {conflict}.</Note>}
          </>
        )}
      </div>
    </Drawer>
  );
}
