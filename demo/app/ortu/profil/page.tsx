"use client";
import { CircleHelp, Download, LogOut, Users, X } from "lucide-react";
import { useState } from "react";
import { ClubLogo } from "@/components/features/club-logo";
import { ClubAbout } from "@/components/features/club-profile";
import { HelpSheet, ParentDataSheet } from "@/components/features/parent-sheets";
import { MobilePage } from "@/components/shell/mobile-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Avatar, Card, EmptyState, Note } from "@/components/ui/display";
import { IconBox, RowCard } from "@/components/ui/extra";
import { Select, Textarea, Toggle } from "@/components/ui/form";
import { Sheet } from "@/components/ui/overlay";
import { inisial } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { requestDataExport, requestDeletion, updateConsent } from "@/store/actions/people";
import { toast } from "@/store/toast";
import { useView } from "@/store/view";

export default function ProfilPage() {
  const v = useView();
  const [panel, setPanel] = useState<"data" | "help" | "club" | null>(null);
  const g = v.guardians.find((x) => x.id === v.demoUsers.parent.guardianId);
  const [open, setOpen] = useState(false);
  const [kid, setKid] = useState("");
  const [reason, setReason] = useState("");
  const { loading, run } = useServerAction();
  const waiting = new Set(v.pendingApprovals.filter((a) => a.type === "data_deletion").map((a) => a.playerId));
  const player = v.kids.find((k) => k.id === kid);
  const consent = (c: Parameters<typeof updateConsent>[0], msg: string) => run(() => { updateConsent(c); toast(msg); });
  return (
    <MobilePage title="Profil" sub={`${g?.name} · ${g?.phone}`}>
      {g && <RowCard onClick={() => setPanel("data")} lead={<Avatar initials={inisial(g.name)} photo={g.photo} size={48} />} title="Edit profil saya" sub="Foto, nama, email, dan alamat" />}
      <h2 className="t-caption-bold text-ink-2">Anak terdaftar</h2>
      {v.kids.length === 0 && <Card><EmptyState icon={Users} title="Belum ada anak terdaftar"><ButtonLink href="/ortu/daftar">Daftarkan anak</ButtonLink></EmptyState></Card>}
      {v.kids.map((k) => <RowCard key={k.id} href={`/ortu/anak/detail/?id=${k.id}`} lead={<Avatar initials={k.initials} photo={k.photo} size={36} />} title={k.name} sub={waiting.has(k.id) ? "Permintaan hapus data sedang diproses" : `${v.team(k.teamId)?.name ?? "Belum ada tim"} · ${v.club.name}`} />)}
      <h2 className="t-caption-bold text-ink-2">Privasi data anak</h2>
      <Card className="flex shrink-0 flex-col gap-3 p-4">
        <Toggle label="Izin foto & video" desc="Klub boleh memakai foto anak di media sosial" disabled={loading} checked={!!g?.photoConsent} onChange={(on) => consent({ photoConsent: on }, on ? "Izin foto diberikan" : "Izin foto dicabut")} />
        <Toggle label="Notifikasi WhatsApp" desc="Jadwal, tagihan, dan info pelatih" disabled={loading} checked={!!g?.waOptIn} onChange={(on) => consent({ waOptIn: on }, on ? "Notifikasi WhatsApp aktif" : "Notifikasi WhatsApp dimatikan")} />
      </Card>
      {v.kids.length > 0 && <>
        <RowCard onClick={() => void run(() => { requestDataExport(); toast("File dikirim dalam 24 jam"); })} lead={<IconBox icon={Download} />} title="Unduh data anak" sub="Salinan data dalam format PDF/Excel" />
        <RowCard onClick={() => { setKid(v.kids.find((k) => !waiting.has(k.id))?.id ?? ""); setOpen(true); }} lead={<IconBox icon={X} tone="danger" />} title="Minta hapus data" sub="Diproses klub maks. 14 hari sesuai UU PDP" />
      </>}
      <h2 className="t-caption-bold text-ink-2">Lainnya</h2>
      <RowCard onClick={() => setPanel("club")} lead={<ClubLogo club={v.club} size={36} />} title="Tentang klub" sub="Alamat, kontak, dan jam layanan" />
      <RowCard onClick={() => setPanel("help")} lead={<IconBox icon={CircleHelp} />} title="Bantuan" sub="Pertanyaan umum & pesan ke admin" />
      <RowCard href="/ortu/masuk" lead={<IconBox icon={LogOut} tone="plain" />} title="Keluar" />
      {panel === "data" && g && <ParentDataSheet guardian={g} onClose={() => setPanel(null)} />}
      <Sheet open={panel === "club"} onOpenChange={(o) => !o && setPanel(null)} title="Tentang klub"><ClubAbout club={v.club} /></Sheet>
      {panel === "help" && <HelpSheet onClose={() => setPanel(null)} />}
      <Sheet open={open} onOpenChange={setOpen} title="Minta hapus data" desc="Permintaan ditinjau owner klub.">
        <div className="flex flex-col gap-4">
          <Select label="Anak" value={kid} onChange={(e) => setKid(e.target.value)}>{!kid && <option value="">Semua sudah diajukan</option>}{v.kids.map((k) => <option key={k.id} value={k.id} disabled={waiting.has(k.id)}>{k.name}{waiting.has(k.id) ? " (sudah diajukan)" : ""}</option>)}</Select>
          <Textarea label="Alasan" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
          <Note tone="danger">Profil, dokumen, foto, dan rapor dihapus permanen setelah disetujui.</Note>
          <Button block variant="danger" loading={loading} disabled={!player || !reason.trim()} onClick={() => run(() => { if (player) requestDeletion(player, reason.trim()); toast("Permintaan hapus data terkirim"); setOpen(false); setReason(""); })}>Kirim permintaan</Button>
        </div>
      </Sheet>
    </MobilePage>
  );
}
