"use client";
import { MessageSquare, Users } from "lucide-react";
import { useState } from "react";
import { MobilePage } from "@/components/shell/mobile-shell";
import { Button } from "@/components/ui/button";
import { Card, EmptyState, Note } from "@/components/ui/display";
import { Checkbox, RadioCard } from "@/components/ui/extra";
import { Textarea } from "@/components/ui/form";
import { Chip } from "@/components/ui/nav";
import { tanggalPendek, timPendek } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { recipients, sendAnnouncement, type Audience } from "@/store/actions/comms";
import { toast } from "@/store/toast";
import { byTime, useView, type View } from "@/store/view";

const TITLES = ["Latihan dibatalkan", "Bawa perlengkapan tanding", "Jam latihan berubah"];
function template(v: View, title: string, teamId: string) {
  const next = v.sessions.filter((x) => x.teamId === teamId && x.date > v.today && x.status === "scheduled").toSorted(byTime);
  const match = next.find((x) => x.type === "match");
  const s = title === TITLES[1] ? (match ?? next[0]) : next[0];
  const when = s ? `${tanggalPendek(s.date)} pukul ${s.start}` : "[tanggal dan jam]";
  const place = v.location(s?.locationId)?.name ?? "[lokasi]";
  if (title === TITLES[0]) return `Ayah/Bunda, latihan ${when} dibatalkan. Jadwal pengganti akan kami kabari di aplikasi.`;
  if (title === TITLES[1]) return `Ayah/Bunda, untuk ${match ? "uji tanding" : "latihan"} ${when} mohon anak membawa jersey hijau & putih, sepatu, dan botol minum. Kumpul 30 menit sebelumnya di ${place}.`;
  return `Ayah/Bunda, latihan ${when} di ${place} berubah jam menjadi [jam baru]. Mohon isi ulang RSVP di aplikasi.`;
}

export default function PesanPage() {
  const v = useView();
  const first = v.coachTeams[0]?.id ?? "";
  const [to, setTo] = useState(first);
  const [ids, setIds] = useState<string[]>([]);
  const [title, setTitle] = useState(TITLES[1]);
  const [text, setText] = useState(() => template(v, TITLES[1], first));
  const { loading, run } = useServerAction();
  const pick = to === "pick";
  const audience: Audience = pick ? { kind: "players", ids } : { kind: "team", id: to };
  const n = recipients(v, audience).length;
  const team = v.team(to);
  const blank = /\[.+?\]/.test(text);
  const choose = (t: string) => { setTitle(t); setText(template(v, t, pick ? first : to)); };
  const send = () => run(() => {
    sendAnnouncement({ title, body: text.trim(), audience, label: pick ? `${ids.length} pemain` : `Tim ${team?.name}`, by: v.staffer(v.demoUsers.coach)?.name ?? "Pelatih", wa: true });
    toast(`Terkirim ke ${n} orang tua`);
  });
  if (!first) return <MobilePage title="Kirim info"><Card><EmptyState icon={Users} title="Belum ada tim" desc="Anda bisa mengirim info setelah punya tim." /></Card></MobilePage>;
  return (
    <MobilePage title="Kirim info" sub={pick ? "Ke orang tua pemain pilihan" : `Ke orang tua tim ${team?.name}`} back="/pelatih" footer={<Button block loading={loading} disabled={!n || !text.trim() || blank} onClick={send}>Kirim ke {n} orang tua</Button>}>
      <div className="shrink-0"><p className="t-caption-bold text-ink-2">Kirim ke</p><div className="flex flex-wrap gap-x-2">{v.coachTeams.map((t) => <Chip key={t.id} active={to === t.id} onClick={() => { setTo(t.id); setText(template(v, title, t.id)); }}>{timPendek(t.name)}</Chip>)}<Chip active={pick} onClick={() => setTo("pick")}>Pilih pemain</Chip></div></div>
      {pick && <Card className="max-h-56 shrink-0 overflow-y-auto px-4 py-2">{v.coachTeams.flatMap((t) => v.members(t.id)).map((p) => <Checkbox key={p.id} label={p.name} checked={ids.includes(p.id)} onChange={(c) => setIds(c ? [...ids, p.id] : ids.filter((x) => x !== p.id))} />)}</Card>}
      <fieldset className="flex shrink-0 flex-col gap-2"><legend className="t-caption-bold mb-1.5 text-ink-2">Template cepat</legend>{TITLES.map((t) => <RadioCard key={t} name="template" checked={title === t} onChange={() => choose(t)} title={t} />)}</fieldset>
      <div className="shrink-0"><Textarea label="Pesan" rows={5} value={text} error={blank ? "Lengkapi bagian dalam kurung siku dulu" : undefined} onChange={(e) => setText(e.target.value)} /></div>
      <Note icon={MessageSquare}>Terkirim di aplikasi & WhatsApp. Orang tua bisa membalas RSVP langsung.</Note>
    </MobilePage>
  );
}
