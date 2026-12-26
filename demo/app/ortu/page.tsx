"use client";
import { Calendar, Megaphone, Plus, Star, Users, Wallet } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { MobilePage } from "@/components/shell/mobile-shell";
import { NotificationBell } from "@/components/shell/notifications";
import { RsvpButtons } from "@/components/features/rsvp-buttons";
import { ButtonLink } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState } from "@/components/ui/display";
import { IconBox, RowCard } from "@/components/ui/extra";
import { Sheet } from "@/components/ui/overlay";
import { RSVP_BADGE } from "@/lib/badges";
import { cn } from "@/lib/cn";
import { namaDepan, periode, persen, rupiah, sapaan, tanggalBulan, tanggalPendek } from "@/lib/format";
import { kuLabel } from "@/lib/ku";
import { averageScore } from "@/lib/rapor";
import { invoiceLabel } from "@/store/actions/money";
import type { Announcement } from "@/store/types";
import { byTime, sessionTitle, useView } from "@/store/view";

export default function BerandaOrtu() {
  const v = useView();
  const [open, setOpen] = useState<Announcement | null>(null);
  const child = v.kids.find((k) => k.id === v.activeChildId) ?? v.kids[0];
  const parent = v.demoUsers.parent;

  if (!child) {
    return (
      <MobilePage title={`Halo, ${sapaan(parent.name)}`} sub={v.club.name} action={<NotificationBell role="parent" />}>
        <Card><EmptyState icon={Users} title="Belum ada anak terdaftar" desc="Daftarkan anak untuk melihat jadwal, tagihan, dan rapornya."><ButtonLink href="/ortu/daftar">Daftarkan anak</ButtonLink></EmptyState></Card>
      </MobilePage>
    );
  }
  const replyOf = (id: string) => v.rsvp.find((r) => r.sessionId === id && r.playerId === child.id)?.status ?? "pending";
  // Sesi hari ini yang sudah dijawab tidak perlu ditanyakan lagi; tampilkan yang berikutnya.
  const upcoming = v.sessions.filter((x) => x.teamId && x.teamId === child.teamId && x.date > v.today && x.status === "scheduled").toSorted(byTime);
  const next = upcoming[0];
  const status = next ? replyOf(next.id) : "pending";
  const bills = v.invoices.filter((i) => i.playerId === child.id && i.status !== "paid");
  const latest = v.assessments.filter((a) => a.playerId === child.id && a.shared).toSorted((a, b) => b.period.localeCompare(a.period))[0];
  const news = v.announcements.filter((a) => !a.scheduledFor && (a.guardianIds ? a.guardianIds.includes(parent.guardianId) : a.teamIds === null || v.kids.some((k) => k.teamId && a.teamIds?.includes(k.teamId)))).slice(0, 4);
  const team = v.team(child.teamId);

  return (
    <MobilePage title={`Halo, ${sapaan(parent.name)}`} sub={v.club.name} action={<NotificationBell role="parent" />}>
      <div className="-mx-4 flex shrink-0 gap-2 overflow-x-auto px-4 py-0.5" role="group" aria-label="Pilih anak">
        {v.kids.map((k) => {
          const on = k.id === child.id;
          return (
            <button key={k.id} type="button" aria-pressed={on} onClick={() => v.setActiveChild(k.id)} className={cn("t-caption-bold flex h-10 shrink-0 items-center gap-2 rounded-full border pr-3.5 pl-1.5", on ? "border-navy-900 bg-navy-900 text-ink-inv" : "border-line bg-surface text-ink-2")}>
              <Avatar initials={k.initials} size={28} />{namaDepan(k.name)} · {kuLabel(v.ku(k))}
            </button>
          );
        })}
        <Link href="/ortu/daftar" aria-label="Daftarkan anak lain" className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line text-ink-2"><Plus size={18} strokeWidth={1.75} aria-hidden /></Link>
      </div>

      {next ? (
        <Card tone="navy" className="flex shrink-0 flex-col gap-2.5 p-4">
          <div className="flex gap-2"><Badge tone="green">{next.type === "match" ? "Pertandingan berikutnya" : "Latihan berikutnya"}</Badge>{status !== "pending" && <Badge tone={RSVP_BADGE[status][0]}>{RSVP_BADGE[status][1]}</Badge>}</div>
          <h2 className="t-h2">{tanggalPendek(next.date)} · {next.start}</h2>
          <p className="t-small text-navy-muted">{next.type === "match" ? sessionTitle(v, next) : team?.name} · {v.location(next.locationId)?.name}</p>
          <RsvpButtons session={next} playerId={child.id} childName={namaDepan(child.name)} current={status} />
        </Card>
      ) : (
        <Card tone="navy" className="flex shrink-0 items-center gap-3 p-4"><Calendar size={22} strokeWidth={1.75} aria-hidden /><p className="t-medium">{team ? "Belum ada jadwal latihan berikutnya" : "Menunggu penempatan tim dari admin"}</p></Card>
      )}

      {bills.map((b) => (
        <div key={b.id} className="flex shrink-0 items-center gap-3 rounded-card bg-warning-bg p-3.5">
          <Wallet size={20} strokeWidth={1.75} className="text-warning" aria-hidden />
          <span className="min-w-0 flex-1"><span className="t-medium block">{b.packageId === "fee_reg_once" ? invoiceLabel(b) : `Iuran ${periode(b.period).split(" ")[0]}`} {rupiah(b.amount)}</span><span className="t-caption text-warning">Jatuh tempo {tanggalBulan(b.due)}</span></span>
          <ButtonLink href={`/ortu/bayar/${b.id}`}>Bayar</ButtonLink>
        </div>
      ))}

      <div className="grid shrink-0 grid-cols-2 gap-2.5">
        <Card className="p-3.5"><p className="t-caption text-ink-2">Kehadiran</p><p className="t-stat">{child.attendance30d === null ? "–" : persen(child.attendance30d)}</p></Card>
        <Link href="/ortu/rapor" className="rounded-card"><Card className="p-3.5"><p className="t-caption text-ink-2">Skill rata-rata</p><p className="t-stat">{latest ? averageScore(latest) : "–"}</p></Card></Link>
      </div>

      <h2 className="t-h3">Info terbaru</h2>
      {news.length === 0 && !latest && <p className="t-small text-ink-2">Belum ada pengumuman.</p>}
      {latest && <RowCard href="/ortu/rapor" lead={<IconBox icon={Star} />} title={`Rapor ${periode(latest.period)} tersedia`} sub={v.staffer(latest.coachId)?.name} />}
      {news.map((a) => <RowCard key={a.id} onClick={() => setOpen(a)} lead={<IconBox icon={Megaphone} />} title={a.title} sub={`${a.by} · ${tanggalBulan(a.date)}`} />)}
      <Sheet open={!!open} onOpenChange={(o) => !o && setOpen(null)} title={open?.title ?? ""} desc={open ? `${open.by} · ${tanggalBulan(open.date)}` : undefined}><p className="t-body whitespace-pre-line">{open?.body}</p></Sheet>
    </MobilePage>
  );
}
