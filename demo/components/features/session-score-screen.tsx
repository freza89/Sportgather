"use client";
import { MessageSquare, WifiOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MobilePage } from "@/components/shell/mobile-shell";
import { Button, ButtonLink, IconButton } from "@/components/ui/button";
import { Card, EmptyState, Note } from "@/components/ui/display";
import { Textarea } from "@/components/ui/form";
import { Chip } from "@/components/ui/nav";
import { Sheet } from "@/components/ui/overlay";
import { cn } from "@/lib/cn";
import { tanggalPendek } from "@/lib/format";
import { presentPlayers } from "@/lib/rapor";
import { useServerAction } from "@/lib/use-server-action";
import { useDemo } from "@/store";
import { saveSessionScores, type Entries } from "@/store/actions/assessment";
import { toast } from "@/store/toast";
import type { Player } from "@/store/types";
import { useView } from "@/store/view";

const SCALE = [1, 2, 3, 4, 5];
const BACK = "/pelatih/penilaian";

function NoteSheet({ player, value, onClose, onSave }: { player: Player; value: string; onClose: () => void; onSave: (note: string) => void }) {
  const [text, setText] = useState(value);
  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title={`Catatan untuk ${player.name}`} footer={<Button block onClick={() => { onSave(text.trim()); onClose(); }}>Simpan catatan</Button>}>
      <Textarea label="Catatan sesi ini" rows={4} maxLength={200} value={text} hint="Hanya pelatih yang melihat; orang tua hanya melihat nilainya. Jadi bahan catatan rapor bulanan." onChange={(e) => setText(e.target.value)} />
    </Sheet>
  );
}

/** Penilaian setelah latihan: satu aspek untuk semua pemain yang hadir, lalu lanjut sampai semua aspek terisi. */
export function SessionScoreScreen({ sessionId }: { sessionId: string }) {
  const v = useView();
  const router = useRouter();
  const { loading, run } = useServerAction();
  const [aspect, setAspect] = useState(v.skillAspects[0]);
  const [noteFor, setNoteFor] = useState<Player | null>(null);
  const session = v.sessions.find((x) => x.id === sessionId);
  const team = v.coachTeams.find((t) => t.id === session?.teamId);
  if (!session || !team) return <MobilePage title="Nilai sesi" back={BACK}><Card><EmptyState title="Sesi tidak ditemukan"><ButtonLink href={BACK}>Ke penilaian</ButtonLink></EmptyState></Card></MobilePage>;
  const players = presentPlayers(v, sessionId);
  const sub = `${team.name} · ${tanggalPendek(session.date)}`;
  if (!players.length) return <MobilePage title="Nilai sesi" sub={sub} back={BACK}><Card><EmptyState title="Isi absensi dulu" desc="Hanya pemain yang hadir yang dinilai."><ButtonLink href={`/pelatih/absensi/${sessionId}`}>Buka absensi</ButtonLink></EmptyState></Card></MobilePage>;

  const key = `sesi-${sessionId}`;
  const rows = v.sessionScores.filter((r) => r.sessionId === sessionId);
  const saved: Entries = Object.fromEntries(rows.map((r) => [r.playerId, { scores: r.scores, note: r.note }]));
  const d = (v.drafts[key] as Entries | undefined) ?? saved;
  const of = (id: string) => d[id] ?? { scores: {} };
  const write = (next: Entries) => useDemo.getState().setDraft(key, next);
  const score = (id: string, n: number) => {
    const { [aspect]: old, ...rest } = of(id).scores;
    write({ ...d, [id]: { ...of(id), scores: old === n ? rest : { ...rest, [aspect]: n } } });
  };
  const fill = (n: number) => write({ ...d, ...Object.fromEntries(players.map((p) => [p.id, { ...of(p.id), scores: { [aspect]: n, ...of(p.id).scores } }])) });
  const count = (s: string) => players.filter((p) => of(p.id).scores[s]).length;
  // Semua aspek wajib terisi untuk semua pemain yang hadir sebelum nilai bisa disimpan.
  const left = players.length - count(aspect);
  const full = v.skillAspects.filter((s) => count(s) === players.length).length;
  const at = v.skillAspects.indexOf(aspect);
  const next = [...v.skillAspects.slice(at + 1), ...v.skillAspects.slice(0, at)].find((s) => count(s) < players.length);
  const go = (s: string) => {
    setAspect(s);
    document.getElementById("aspek")?.scrollIntoView({ block: "start" });
  };
  const save = () => run(() => {
    const offline = saveSessionScores(sessionId, Object.fromEntries(players.map((p) => [p.id, of(p.id)])));
    v.setDraft(key, undefined);
    toast(offline ? "Nilai disimpan di HP, menunggu sinkron" : "Nilai sesi masuk ke rekap bulanan", { tone: offline ? "warning" : "success" });
    router.push(BACK);
  });
  const button = (on: boolean) => cn("t-caption-bold h-10 w-9 rounded-icon border", on ? "border-brand bg-brand text-ink-inv" : "border-line bg-canvas text-ink-2");
  return (
    <MobilePage title="Nilai sesi" sub={sub} back={BACK} footer={<div className="flex flex-col gap-2"><p className="t-caption text-center text-ink-2" aria-live="polite">{left ? `${left} pemain belum dinilai di ${aspect}` : `${full} dari ${v.skillAspects.length} aspek selesai`}</p>{left || !next ? <Button block loading={loading} disabled={left > 0} onClick={save}>{rows.length ? "Perbarui nilai" : "Simpan nilai"}</Button> : <Button block onClick={() => go(next)}>Lanjut ke {next}</Button>}</div>}>
      {v.offlineMode && <Note tone="warning" icon={WifiOff}>Tidak ada sinyal. Nilai disimpan di HP dan terkirim otomatis saat online.</Note>}
      <p className="t-small shrink-0 text-ink-2">Nilai semua aspek untuk setiap pemain yang hadir. Nilai baru bisa disimpan setelah semuanya terisi.</p>
      <div id="aspek" className="flex shrink-0 flex-wrap gap-x-2" role="group" aria-label="Aspek">{v.skillAspects.map((s) => <Chip key={s} active={s === aspect} onClick={() => setAspect(s)}>{s}{count(s) > 0 && ` ${count(s)}/${players.length}`}</Chip>)}</div>
      <Card className="flex shrink-0 items-center justify-between gap-2 px-3 py-2">
        <span className="t-caption-bold text-ink-2">Isi yang kosong</span>
        <span className="flex gap-1">{SCALE.map((n) => <button key={n} type="button" aria-label={`Isi semua yang kosong dengan ${n}`} className={button(false)} onClick={() => fill(n)}>{n}</button>)}</span>
      </Card>
      <Card className="shrink-0 px-3 py-1">
        <ul>{players.map((p) => {
          const e = of(p.id);
          return (
            <li key={p.id} role="group" aria-label={`${p.name}, ${aspect}`} className="flex items-center gap-1 border-t border-line py-2 first:border-t-0">
              <span className="t-medium line-clamp-2 min-w-0 flex-1 break-words">{p.name}</span>
              <IconButton label={`${e.note ? "Ubah" : "Tambah"} catatan ${p.name}`} className={e.note ? "text-brand-dark" : "text-ink-3"} onClick={() => setNoteFor(p)}><MessageSquare size={18} strokeWidth={1.75} aria-hidden /></IconButton>
              <span className="flex gap-1">{SCALE.map((n) => <button key={n} type="button" aria-label={`${p.name} ${aspect} ${n}`} aria-pressed={e.scores[aspect] === n} className={button(e.scores[aspect] === n)} onClick={() => score(p.id, n)}>{n}</button>)}</span>
            </li>
          );
        })}</ul>
      </Card>
      <p className="t-caption shrink-0 text-ink-2">1 perlu banyak latihan · 3 cukup · 5 sangat baik. Draf tersimpan otomatis.</p>
      {noteFor && <NoteSheet player={noteFor} value={of(noteFor.id).note ?? ""} onClose={() => setNoteFor(null)} onSave={(note) => write({ ...d, [noteFor.id]: { ...of(noteFor.id), note } })} />}
    </MobilePage>
  );
}
