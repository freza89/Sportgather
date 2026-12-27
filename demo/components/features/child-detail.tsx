"use client";
import { Calendar, Pencil, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { ChildDocuments } from "./child-documents";
import { ChildEditSheet } from "./parent-sheets";
import { ReportCard } from "./report-card";
import { MobilePage } from "@/components/shell/mobile-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, Note } from "@/components/ui/display";
import { KV } from "@/components/ui/extra";
import { Tabs } from "@/components/ui/nav";
import type { BadgeDef } from "@/lib/badges";
import { missingDocs } from "@/lib/docs";
import { periode, persen, tanggal, tanggalSaja } from "@/lib/format";
import { attendanceMarks } from "@/lib/history";
import { ageAt, kuLabel } from "@/lib/ku";
import type { Attendance, Player } from "@/store/types";
import { useView, type View } from "@/store/view";

type Tab = "info" | "rapor" | "kehadiran" | "dokumen";
export const CHILD_TABS: { value: Tab; label: string }[] = [{ value: "info", label: "Informasi" }, { value: "rapor", label: "Rapor" }, { value: "kehadiran", label: "Kehadiran" }, { value: "dokumen", label: "Dokumen" }];
const MARK: Record<Attendance["status"], BadgeDef> = { H: ["success", "Hadir"], I: ["warning", "Izin"], S: ["info", "Sakit"], A: ["danger", "Tidak hadir"] };

function AttendanceTab({ v, p }: { v: View; p: Player }) {
  const marks = attendanceMarks(p, v.team(p.teamId), v);
  if (!marks.length || p.attendance30d === null) return <Card><EmptyState icon={Calendar} title="Belum ada riwayat kehadiran" desc="Terisi setelah pelatih menyimpan absensi pertama." /></Card>;
  const count = (s: Attendance["status"]) => marks.filter((m) => m.status === s).length;
  return (
    <>
      <Card className="flex shrink-0 flex-col gap-3 p-4">
        <div><p className="t-caption text-ink-2">Kehadiran 30 hari terakhir</p><p className="t-stat">{persen(p.attendance30d)}</p></div>
        <dl className="grid grid-cols-4 gap-2">
          {(["H", "I", "S", "A"] as const).map((s) => <div key={s} className="flex flex-col-reverse items-center rounded-control bg-canvas px-1 py-2.5 text-center"><dt className="t-caption text-ink-2">{MARK[s][1]}</dt><dd className="t-h2">{count(s)}</dd></div>)}
        </dl>
      </Card>
      <h2 className="t-h3">Riwayat latihan</h2>
      <Card className="shrink-0 px-4 py-1">
        <ul>{marks.map((m) => <li key={m.date} className="flex items-center justify-between border-t border-line py-3 first:border-t-0"><span className="t-medium">{tanggal(m.date)}</span><Badge tone={MARK[m.status][0]}>{MARK[m.status][1]}</Badge></li>)}</ul>
      </Card>
      <p className="t-caption text-ink-2">Riwayat sebelum hari ini adalah data contoh.</p>
    </>
  );
}

export function ChildDetail({ id, initial }: { id: string; initial: Tab }) {
  const v = useView();
  const [tab, setTab] = useState<Tab>(initial);
  const [edit, setEdit] = useState(false);
  const p = v.kids.find((k) => k.id === id);
  if (!p) return <MobilePage title="Detail anak" back="/ortu/anak"><Card><EmptyState title="Data anak tidak ditemukan"><ButtonLink href="/ortu/anak">Lihat anak saya</ButtonLink></EmptyState></Card></MobilePage>;
  const team = v.team(p.teamId);
  const needed = missingDocs(p).filter((d) => p.docUploads?.[d]?.status !== "review");
  return (
    <MobilePage title={p.name} sub={team?.name ?? "Belum ada tim"} back="/ortu/anak">
      <Card tone="navy" className="flex shrink-0 items-center gap-4 p-4">
        <Avatar initials={p.initials} photo={p.photo} size={56} />
        <div className="min-w-0 flex-1"><p className="t-h3">{p.name}</p><p className="t-small text-navy-muted">{v.club.name}</p></div>
        <Badge tone="green">{kuLabel(v.ku(p))}</Badge>
      </Card>
      <div className="shrink-0"><Tabs label="Detail anak" tabs={CHILD_TABS} value={tab} onChange={setTab} /></div>
      {tab === "info" && (
        <>
          {needed.length > 0 && <Card className="flex shrink-0 flex-col gap-3 p-4"><Note tone="warning">Dokumen belum lengkap: {needed.join(" dan ").toLowerCase()}.</Note><Button block onClick={() => setTab("dokumen")}>Unggah dokumen</Button></Card>}
          <Button block variant="secondary" className="shrink-0" onClick={() => setEdit(true)}><Pencil size={18} strokeWidth={1.75} aria-hidden /> Edit profil & foto</Button>
          <Card className="flex shrink-0 flex-col gap-3 p-4">
            <KV label="Tanggal lahir">{tanggalSaja(p.dob)} ({ageAt(p.dob, v.today).years} tahun)</KV>
            <KV label="Tim">{team?.name ?? "Menunggu penempatan"}</KV>
            <KV label="Pelatih">{v.staffer(team?.coachId ?? "")?.name ?? "–"}</KV>
            <KV label="Jadwal rutin">{team?.slots.join(" & ") ?? "–"}</KV>
            <KV label="Posisi">{p.position}</KV>
            <KV label="Nomor punggung">{p.number}</KV>
            <KV label="Sekolah">{p.school}</KV>
            <KV label="Bergabung sejak">{periode(p.joinedAt.slice(0, 7))}</KV>
          </Card>
          {p.medical && <Note tone="danger" icon={ShieldAlert}>Riwayat medis: {p.medical}</Note>}
          <p className="t-caption text-ink-2">Nama, tanggal lahir, tim, dan posisi diatur klub. Bila ada yang salah, kirim pesan ke admin lewat Profil → Bantuan.</p>
        </>
      )}
      {tab === "rapor" && <ReportCard v={v} child={p} />}
      {tab === "kehadiran" && <AttendanceTab v={v} p={p} />}
      {tab === "dokumen" && <ChildDocuments p={p} />}
      {edit && <ChildEditSheet player={p} onClose={() => setEdit(false)} />}
    </MobilePage>
  );
}
