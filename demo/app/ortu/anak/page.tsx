"use client";
import { Clock, Plus, Users } from "lucide-react";
import { MobilePage } from "@/components/shell/mobile-shell";
import { ButtonLink } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState } from "@/components/ui/display";
import { IconBox, RowCard } from "@/components/ui/extra";
import { kuLabel } from "@/lib/ku";
import { useView } from "@/store/view";

export default function AnakPage() {
  const v = useView();
  const waiting = v.registrations.filter((r) => r.guardianId === v.demoUsers.parent.guardianId && (r.status === "pending" || r.status === "revision"));
  return (
    <MobilePage title="Anak saya" sub={`${v.kids.length} anak terdaftar`}>
      {v.kids.length === 0 && waiting.length === 0 && <Card><EmptyState icon={Users} title="Belum ada anak terdaftar" desc="Daftarkan anak untuk melihat jadwal, tagihan, dan rapornya." /></Card>}
      {v.kids.map((k) => (
        <RowCard key={k.id} href={`/ortu/anak/detail/?id=${k.id}`} lead={<Avatar initials={k.initials} photo={k.photo} size={48} />} title={k.name}
          sub={`${v.team(k.teamId)?.name ?? "Belum ada tim"} · ${v.staffer(v.team(k.teamId)?.coachId ?? "")?.name ?? kuLabel(v.ku(k))}`} right={<Badge tone="success">Aktif</Badge>} />
      ))}
      {waiting.map((r) => (
        <RowCard key={r.id} lead={<IconBox icon={Clock} />} title={r.child} sub={r.status === "revision" ? "Admin meminta perbaikan dokumen" : "Pendaftaran sedang diperiksa admin"} right={<Badge tone="warning">Menunggu</Badge>} />
      ))}
      <ButtonLink block variant="secondary" href="/ortu/daftar"><Plus size={18} strokeWidth={1.75} aria-hidden /> Daftarkan anak lain</ButtonLink>
    </MobilePage>
  );
}
