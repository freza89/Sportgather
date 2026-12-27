"use client";
import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { missingProfile } from "@/components/features/staff-profile";
import { TeamCoachDialog } from "@/components/features/team-coach-dialog";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, Note } from "@/components/ui/display";
import { MoreMenu } from "@/components/ui/extra";
import { Input, Select } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { Table } from "@/components/ui/table";
import { STAFF_ROLE, STAFF_STATUS } from "@/lib/badges";
import { timPendek } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { formatWa, wajib, waError } from "@/lib/validasi";
import { inviteStaff, resendInvite, updateStaff } from "@/store/actions/club";
import { toast } from "@/store/toast";
import type { Staff } from "@/store/types";
import { useView } from "@/store/view";

const ACCESS = [
  ["Owner", "Super admin: bisa mengubah semua data, termasuk pekerjaan admin, rekening, persetujuan, dan langganan"],
  ["Admin", "Pemain, pelatih, tim, jadwal, tagihan, pengumuman, laporan"],
  ["Pelatih", "Tim sendiri: absensi, penilaian skill, info ke orang tua"],
];

function InviteDialog({ coachOnly, onClose }: { coachOnly: boolean; onClose: () => void }) {
  const v = useView();
  const [f, setF] = useState({ name: "", phone: "", role: "coach" as "admin" | "coach", teamId: "" });
  const [touched, setTouched] = useState(false);
  const { loading, run } = useServerAction();
  const dup = v.staff.some((u) => u.phone === formatWa(f.phone));
  const err = { name: wajib(f.name, "Nama"), phone: waError(f.phone) ?? (dup ? "Nomor ini sudah terdaftar sebagai staf" : undefined), team: f.role === "coach" && !f.teamId ? "Pelatih wajib punya tim" : undefined };
  const team = v.team(f.teamId);
  const submit = () => {
    setTouched(true);
    if (Object.values(err).some(Boolean)) return;
    const phone = formatWa(f.phone);
    void run(() => {
      inviteStaff({ name: f.name.trim(), phone, role: f.role, teamId: f.role === "coach" ? f.teamId : undefined });
      toast(`Undangan terkirim ke ${phone}`);
      onClose();
    });
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={coachOnly ? "Undang pelatih" : "Undang staf"} desc="Undangan dikirim lewat WhatsApp dan berlaku 7 hari." footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} onClick={submit}>Kirim undangan</Button></>}>
      <div className="flex flex-col gap-4">
        <Input label="Nama" value={f.name} error={touched ? err.name : undefined} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <Input label="Nomor WhatsApp" inputMode="tel" placeholder="0812-3456-7890" value={f.phone} error={touched ? err.phone : undefined} onChange={(e) => setF({ ...f, phone: e.target.value })} />
        {!coachOnly && <Select label="Peran" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as typeof f.role })}><option value="coach">Pelatih</option><option value="admin">Admin</option></Select>}
        {f.role === "coach" && (
          <Select label="Tim" value={f.teamId} error={touched ? err.team : undefined} hint={team ? `Menggantikan ${v.staffer(team.coachId)?.name} sebagai pelatih kepala` : undefined} onChange={(e) => setF({ ...f, teamId: e.target.value })}>
            <option value="">Pilih tim</option>{v.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
        )}
      </div>
    </Dialog>
  );
}

/** Daftar staf untuk owner, atau daftar pelatih saja untuk admin. */
export function StaffScreen({ coachOnly = false }: { coachOnly?: boolean }) {
  const v = useView();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [assign, setAssign] = useState(false);
  const rows = coachOnly ? v.staff.filter((u) => u.role === "coach") : v.staff;
  const profileUrl = (u: Staff) => `${coachOnly ? "/admin/pelatih" : "/owner/staf"}/profil/?id=${u.id}`;
  const { run } = useServerAction();
  const lastOwner = v.staff.filter((u) => u.role === "owner" && u.status === "active").length === 1;
  const act = (fn: () => void, msg: string) => () => void run(() => { fn(); toast(msg); });
  const menu = (u: Staff) => {
    const waiting = u.status === "invited" || u.status === "expired";
    const teams = v.teams.filter((t) => t.coachId === u.id);
    return [
      { label: "Lihat profil", onSelect: () => router.push(profileUrl(u)) },
      ...(u.role === "owner" || coachOnly ? [] : [{ label: u.role === "admin" ? "Ubah jadi pelatih" : teams.length ? "Ubah jadi admin (masih punya tim)" : "Ubah jadi admin", disabled: u.role === "coach" && teams.length > 0, onSelect: act(() => updateStaff(u.id, { role: u.role === "admin" ? "coach" : "admin" }), "Peran diubah") }]),
      ...(waiting ? [{ label: "Kirim ulang undangan", onSelect: act(() => resendInvite(u.id), `Undangan terkirim ke ${u.phone}`) }] : []),
      ...(u.status === "invited" ? [{ label: "Simulasikan kedaluwarsa", onSelect: act(() => updateStaff(u.id, { status: "expired" }), "Undangan kedaluwarsa") }] : []),
      ...(waiting ? [] : [{ label: u.role === "owner" && lastOwner ? "Nonaktifkan (owner terakhir)" : u.status === "active" && teams.length ? "Nonaktifkan (masih punya tim)" : u.status === "inactive" ? "Aktifkan lagi" : "Nonaktifkan", danger: u.status === "active", disabled: (u.role === "owner" && lastOwner) || (u.status === "active" && teams.length > 0), onSelect: act(() => updateStaff(u.id, { status: u.status === "inactive" ? "active" : "inactive" }), u.status === "inactive" ? `${u.name} aktif lagi` : `${u.name} dinonaktifkan`) }]),
    ];
  };
  return (
    <>
      <PageHeader title={coachOnly ? "Pelatih" : "Staf & peran"} sub={`${rows.length} ${coachOnly ? "pelatih" : "staf"} · undangan dikirim lewat WhatsApp`}><Button variant="secondary" disabled={!v.teams.length} onClick={() => setAssign(true)}>Atur pelatih tim</Button><Button onClick={() => setOpen(true)}>{coachOnly ? "Undang pelatih" : "Undang staf"}</Button></PageHeader>
      <div className="flex items-start gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <Table caption={coachOnly ? "Daftar pelatih" : "Daftar staf"} rows={rows} empty={<EmptyState title="Belum ada pelatih" desc="Undang pelatih setelah tim dibuat, agar absensi dan penilaian bisa berjalan." />} rowKey={(u) => u.id} columns={[
            { key: "n", header: "Nama", cell: (u) => <span className="flex items-center gap-2.5"><Avatar initials={u.initials} photo={u.photo} /><span><Link href={profileUrl(u)} className="t-medium flex min-h-6 items-center hover:underline">{u.name}</Link><span className="t-caption text-ink-2">{u.phone}</span>{missingProfile(u).length > 0 && <span className="t-caption block text-warning">Profil belum lengkap</span>}</span></span> },
            ...(coachOnly ? [] : [{ key: "r", header: "Peran", cell: (u: Staff) => <Badge tone={STAFF_ROLE[u.role][0]}>{STAFF_ROLE[u.role][1]}</Badge> }]),
            { key: "t", header: "Tim", cell: (u) => u.role === "coach" ? v.teams.filter((t) => t.coachId === u.id).map((t) => timPendek(t.name)).join(" · ") || "Belum ada tim" : "Semua" },
            { key: "s", header: "Status", cell: (u) => <Badge tone={STAFF_STATUS[u.status][0]}>{STAFF_STATUS[u.status][1]}</Badge> },
            { key: "a", header: <span className="sr-only">Aksi</span>, width: 56, cell: (u) => <MoreMenu label={`Aksi untuk ${u.name}`} items={menu(u)} /> },
          ]} />
          {!coachOnly && v.staff.length === 1 && <Card><EmptyState title="Baru Anda sendiri di sini" desc="Undang admin dan pelatih agar pekerjaan klub terbagi."><Button onClick={() => setOpen(true)}>Undang staf</Button></EmptyState></Card>}
        </div>
        {!coachOnly && <Card className="flex w-[380px] shrink-0 flex-col gap-3">
          <h2 className="t-h3">Hak akses per peran</h2>
          {ACCESS.map(([r, d]) => <div key={r} className="rounded-control bg-canvas px-3 py-2.5"><p className="t-medium">{r}</p><p className="t-caption text-ink-2">{d}</p></div>)}
          <Note icon={ShieldCheck}>Dokumen usia anak hanya bisa dibuka owner & admin; setiap akses tercatat di audit log.</Note>
        </Card>}
      </div>
      {open && <InviteDialog coachOnly={coachOnly} onClose={() => setOpen(false)} />}
      {assign && <TeamCoachDialog v={v} onClose={() => setAssign(false)} />}
    </>
  );
}
