"use client";
import { Calendar, Clock, FileText, LogOut, MessageSquare, Star } from "lucide-react";
import { useState } from "react";
import { EditDialog, licenseBadge, LicenseDialog, missingProfile } from "@/components/features/staff-profile";
import { MobilePage } from "@/components/shell/mobile-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, Note } from "@/components/ui/display";
import { IconBox, KV, RowCard } from "@/components/ui/extra";
import { Sheet } from "@/components/ui/overlay";
import { STAFF_STATUS } from "@/lib/badges";
import { tanggalPendek, tanggalSaja } from "@/lib/format";
import { presentPlayers, scoredSessions } from "@/lib/rapor";
import { useView, type View } from "@/store/view";

/** Sesi yang sudah diajar: dari absensi yang tersimpan dan sesi yang sudah dinilai. */
function taught(v: View) {
  const m = new Map(scoredSessions(v).map((s) => [s.id, { id: s.id, teamId: s.teamId, date: s.date, present: s.rows.length }]));
  const teams = new Set(v.coachTeams.map((t) => t.id));
  for (const x of v.sessions) if (x.status === "done" && x.teamId && teams.has(x.teamId)) m.set(x.id, { id: x.id, teamId: x.teamId, date: x.date, present: presentPlayers(v, x.id).length });
  return [...m.values()].sort((a, b) => b.date.localeCompare(a.date));
}

export default function ProfilPelatih() {
  const v = useView();
  const [open, setOpen] = useState<"edit" | "license" | "history" | null>(null);
  const u = v.staffer(v.demoUsers.coach);
  if (!u) return <MobilePage title="Profil saya"><Card><EmptyState title="Belum ada profil pelatih" desc="Owner mengundang pelatih lewat Staf & Peran." /></Card></MobilePage>;
  const p = u.profile ?? {};
  const missing = missingProfile(u);
  const history = taught(v);
  const badge = p.license && p.licenseUntil ? licenseBadge(p.licenseUntil, v.today) : null;
  const close = () => setOpen(null);
  return (
    <MobilePage title="Profil saya">
      <Card tone="navy" className="flex shrink-0 items-center gap-4 p-4">
        <Avatar initials={u.initials} photo={u.photo} size={64} />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5"><h2 className="t-h2">{u.name}</h2><p className="t-small text-navy-muted">{v.club.name}</p><Badge tone={STAFF_STATUS[u.status][0]}>Pelatih · {STAFF_STATUS[u.status][1]}</Badge></div>
      </Card>
      {missing.length > 0 && <Note tone="warning">Profil belum lengkap: {missing.join(", ")}.</Note>}
      <Card className="flex shrink-0 flex-col gap-3 p-4">
        <h2 className="t-h3">Data pribadi</h2>
        <KV label="WhatsApp">{u.phone}</KV>
        <KV label="Email"><span className="break-all">{p.email ?? "–"}</span></KV>
        <KV label="Tanggal lahir">{p.dob ? tanggalSaja(p.dob) : "–"}</KV>
        <KV label="Alamat">{p.address ?? "–"}</KV>
        <KV label="Kontak darurat">{p.emergencyName ?? "–"}{p.emergencyPhone && <span className="t-caption block text-ink-2">{p.emergencyPhone}</span>}</KV>
        <Button block variant="secondary" onClick={() => setOpen("edit")}>Edit profil & foto</Button>
      </Card>
      <Card className="flex shrink-0 flex-col gap-3 p-4">
        <div className="flex items-center justify-between"><h2 className="t-h3">Lisensi</h2>{badge && <Badge tone={badge[0]}>{badge[1]}</Badge>}</div>
        <KV label="Jenis">{p.license ?? "–"}</KV>
        <KV label="Berlaku sampai">{p.licenseUntil ? tanggalSaja(p.licenseUntil) : "–"}</KV>
        {p.licenseFile && <p className="t-small flex items-center gap-2 rounded-control bg-canvas p-3"><FileText size={18} strokeWidth={1.75} className="shrink-0" aria-hidden /><span className="truncate">{p.licenseFile}</span></p>}
        <Button block variant="secondary" onClick={() => setOpen("license")}>{p.licenseFile ? "Perbarui lisensi" : "Unggah lisensi"}</Button>
      </Card>
      <RowCard href="/pelatih/jadwal" lead={<IconBox icon={Calendar} />} title="Jadwal & tim diampu" sub={v.coachTeams.map((t) => t.name).join(", ") || "Belum ada tim"} />
      <RowCard onClick={() => setOpen("history")} lead={<IconBox icon={Clock} />} title="Riwayat mengajar" sub={`${history.length} sesi tercatat`} />
      <RowCard href="/pelatih/penilaian/?tab=rekap" lead={<IconBox icon={Star} />} title="Rekap nilai & rapor" sub="Rekap bulanan tiap pemain" />
      <RowCard href="/pelatih/pesan" lead={<IconBox icon={MessageSquare} />} title="Kirim info" sub="Pesan ke orang tua" />
      <ButtonLink block variant="secondary" href="/" className="shrink-0"><LogOut size={18} strokeWidth={1.75} aria-hidden /> Keluar</ButtonLink>
      {open === "edit" && <EditDialog u={u} v={v} self onClose={close} />}
      {open === "license" && <LicenseDialog u={u} onClose={close} />}
      <Sheet open={open === "history"} onOpenChange={(o) => !o && close()} title="Riwayat mengajar">
        {history.length === 0 && <EmptyState icon={Clock} title="Belum ada sesi" />}
        <ul>{history.map((s) => <li key={s.id} className="flex items-center justify-between gap-3 border-t border-line py-3 first:border-t-0"><span><span className="t-medium block">{v.team(s.teamId)?.name}</span><span className="t-caption text-ink-2">{tanggalPendek(s.date)}</span></span><span className="t-caption text-ink-2">{s.present} hadir</span></li>)}</ul>
      </Sheet>
    </MobilePage>
  );
}
