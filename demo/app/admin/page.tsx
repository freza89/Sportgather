"use client";
import Link from "next/link";
import { DuesStatus, DuesTrend, LatestAnnouncements, LatestPayments, TasksCard, TodaySessions } from "@/components/features/admin-dashboard";
import { PageHeader } from "@/components/shell/desktop-shell";
import { ButtonLink } from "@/components/ui/button";
import { Card, EmptyState, StatCard } from "@/components/ui/display";
import { namaDepan, periode, persen, rupiahRingkas, tanggal } from "@/lib/format";
import { duesSummary } from "@/lib/stats";
import { byTime, useView } from "@/store/view";

export default function AdminDashboardPage() {
  const v = useView();
  const dues = duesSummary(v.invoices, v.period);
  const month = periode(v.period).split(" ")[0];
  const joined = v.active.filter((p) => p.joinedAt.startsWith(v.period)).length;
  const sessions = v.sessions.filter((x) => x.date === v.today && x.type !== "holiday" && x.status !== "cancelled").toSorted(byTime);
  const matches = sessions.filter((x) => x.type === "match").length;
  const isNew = v.active.length === 0;
  const user = v.staffer(v.role === "owner" ? v.demoUsers.owner : v.demoUsers.admin);
  return (
    <>
      <PageHeader title={user ? `Halo, ${namaDepan(user.name)}` : "Dashboard admin"} sub={`Ringkasan operasional ${v.club.name} · ${tanggal(v.today)}`}>
        <ButtonLink variant="secondary" href="/admin/pemain">Lihat pemain</ButtonLink>
        <ButtonLink href="/admin/jadwal">Atur jadwal</ButtonLink>
      </PageHeader>
      <div className="grid grid-cols-4 gap-5">
        <Link href="/admin/pemain" className="rounded-card"><StatCard label="Pemain aktif" value={String(v.active.length)} hint={joined ? `+${joined} pemain bulan ini` : isNew ? "Belum ada pemain" : v.club.season.name} hintTone={joined ? "success" : "neutral"} /></Link>
        <Link href="/admin/iuran" className="rounded-card"><StatCard label={`Iuran ${month} diterima`} value={rupiahRingkas(dues.paid.amount)} hint={dues.total ? `${persen(dues.paidRate)} dari ${rupiahRingkas(dues.total)}` : "Belum ada tagihan"} /></Link>
        <Link href="/admin/iuran/?status=overdue" className="rounded-card"><StatCard label="Tagihan terlambat" value={rupiahRingkas(dues.overdue.amount)} hint={dues.overdue.count ? `${dues.overdue.count} pemain` : "Tidak ada tunggakan"} hintTone={dues.overdue.count ? "danger" : "success"} /></Link>
        <Link href="/admin/jadwal" className="rounded-card"><StatCard label="Jadwal hari ini" value={`${sessions.length} kegiatan`} hint={sessions.length ? `${sessions.length - matches} latihan${matches ? ` · ${matches} pertandingan` : ""}` : "Tidak ada kegiatan"} /></Link>
      </div>
      {isNew ? (
        <Card><EmptyState title="Mulai dari data pemain" desc="Impor dari Excel atau tambah satu per satu. Jadwal dan tagihan menyusul."><ButtonLink href="/admin/pemain/impor">Impor Excel</ButtonLink><ButtonLink variant="secondary" href="/admin/pemain">Tambah pemain</ButtonLink></EmptyState></Card>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-5"><TasksCard v={v} /><TodaySessions v={v} sessions={sessions} /><LatestPayments v={v} /></div>
          <div className="grid grid-cols-3 gap-5"><DuesTrend v={v} /><DuesStatus v={v} /><LatestAnnouncements v={v} /></div>
        </>
      )}
    </>
  );
}
