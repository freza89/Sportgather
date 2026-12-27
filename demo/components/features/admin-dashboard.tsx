"use client";
import { Calendar, CheckCircle2, ClipboardList, FileText, Package, Receipt, UserPlus, Wallet, Wrench, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, type BadgeTone } from "@/components/ui/display";
import { IconBox } from "@/components/ui/extra";
import { sessionBadge } from "@/lib/badges";
import { cn } from "@/lib/cn";
import { docsToReview } from "@/lib/docs";
import { lastMonths, ledger } from "@/lib/finance";
import { bulanPendek, persen, rupiah, rupiahRingkas, tambahHari, tanggalBulan, tanggalPendek } from "@/lib/format";
import { facilitiesInRepair, isLow } from "@/lib/inventory";
import { duesSummary } from "@/lib/stats";
import { invoiceLabel } from "@/store/actions/money";
import type { Session } from "@/store/types";
import { sessionTitle, type View } from "@/store/view";

function Panel({ title, href, link, children }: { title: string; href: string; link: string; children: ReactNode }) {
  return (
    <Card className="flex min-w-0 flex-col gap-2">
      <div className="flex min-h-10 items-center justify-between gap-3"><h2 className="t-h3">{title}</h2><Link href={href} className="t-caption-bold inline-flex min-h-6 items-center text-brand-dark hover:underline">{link}</Link></div>
      {children}
    </Card>
  );
}

const SOON_DAYS = 7;

/** Pekerjaan admin yang menunggu, paling mendesak di atas. */
export function TasksCard({ v }: { v: View }) {
  const soon = v.invoices.filter((i) => i.status === "pending" && !i.proof && i.due >= v.today && i.due <= tambahHari(v.today, SOON_DAYS));
  const late = v.invoices.filter((i) => i.status === "overdue" && !i.proof);
  const total = (rows: { amount: number }[]) => rupiah(rows.reduce((n, i) => n + i.amount, 0));
  const all: { icon: LucideIcon; title: string; sub: string; n: number; tone: BadgeTone; href: string }[] = [
    { icon: Receipt, title: "Cek bukti transfer", sub: `${total(v.proofs)} menunggu konfirmasi`, n: v.proofs.length, tone: "info", href: "/admin/iuran/?status=proof" },
    { icon: UserPlus, title: "Verifikasi pendaftar", sub: "Periksa data dan dokumen anak", n: v.registrations.filter((r) => r.status === "pending").length, tone: "green", href: "/admin/verifikasi" },
    { icon: FileText, title: "Periksa dokumen pemain", sub: "Kiriman baru dari orang tua", n: v.active.filter((p) => docsToReview(p).length > 0).length, tone: "info", href: "/admin/pemain/?dokumen=1" },
    { icon: Wallet, title: "Tagihan terlambat", sub: `${total(late)} perlu ditindaklanjuti`, n: late.length, tone: "danger", href: "/admin/iuran/?status=overdue" },
    { icon: ClipboardList, title: "Tagihan mendekati jatuh tempo", sub: "Kirim pengingat ke orang tua", n: soon.length, tone: "warning", href: "/admin/iuran/?status=pending" },
    { icon: Wrench, title: "Fasilitas diperbaiki", sub: "Tandai siap setelah selesai", n: facilitiesInRepair(v).length, tone: "warning", href: "/admin/fasilitas" },
    { icon: Package, title: "Stok barang menipis", sub: "Di bawah jumlah minimal", n: v.inventory.filter(isLow).length, tone: "warning", href: "/admin/fasilitas/?tab=inventaris" },
  ];
  const tasks = all.filter((t) => t.n > 0);
  return (
    <Card className="flex min-w-0 flex-col gap-2">
      <h2 className="t-h3 flex min-h-10 items-center">Tugas hari ini</h2>
      {tasks.length === 0 && <EmptyState icon={CheckCircle2} title="Semua beres" desc="Tidak ada tugas yang menunggu." />}
      {tasks.map((t) => (
        <Link key={t.title} href={t.href} className="flex items-center gap-3 rounded-control bg-canvas p-2.5 hover:bg-line">
          <IconBox icon={t.icon} tone="plain" />
          <span className="min-w-0 flex-1"><span className="t-medium block">{t.title}</span><span className="t-caption block text-ink-2">{t.sub}</span></span>
          <Badge tone={t.tone}>{t.n}</Badge>
        </Link>
      ))}
    </Card>
  );
}

export function TodaySessions({ v, sessions }: { v: View; sessions: Session[] }) {
  return (
    <Panel title="Jadwal hari ini" href="/admin/jadwal" link="Lihat jadwal">
      {sessions.length === 0 && <EmptyState icon={Calendar} title="Tidak ada kegiatan hari ini" />}
      <ul>{sessions.map((x) => {
        const [tone, label] = sessionBadge(x, v.attendance.filter((a) => a.sessionId === x.id && a.status === "H").length, false);
        return (
          <li key={x.id} className="flex gap-3 border-t border-line py-3 first:border-t-0">
            <span className="t-caption-bold w-11 shrink-0 pt-0.5">{x.start}<span className="t-caption block text-ink-2">{x.end}</span></span>
            <span className="min-w-0 flex-1"><span className="t-medium block">{sessionTitle(v, x)}</span><span className="t-caption block text-ink-2">{v.location(x.locationId)?.name} · {v.staffer(v.team(x.teamId)?.coachId ?? "")?.name}</span><span className="t-caption block text-ink-2">{v.rsvpCount(x.id).yes} konfirmasi hadir</span></span>
            <span className="shrink-0"><Badge tone={tone}>{label}</Badge></span>
          </li>
        );
      })}</ul>
    </Panel>
  );
}

/** Pembayaran yang dikonfirmasi selama demo selalu di atas, lalu tagihan lunas terbaru. */
function latestPayments(v: View, n: number) {
  const fresh = v.paymentHistory.filter((h) => h.id.startsWith("k")).map((h) => ({ id: h.id, playerId: h.playerId, label: h.label, amount: h.amount, date: h.date, method: h.method }));
  const known = new Set(fresh.map((h) => h.playerId + h.label));
  const rest = v.invoices.flatMap((i) => (i.paidAt && !known.has(i.playerId + invoiceLabel(i)) ? [{ id: i.id, playerId: i.playerId, label: invoiceLabel(i), amount: i.amount, date: i.paidAt, method: i.method ?? "" }] : []));
  return [...fresh, ...rest.sort((a, b) => b.date.localeCompare(a.date))].slice(0, n);
}

export function LatestPayments({ v }: { v: View }) {
  const rows = latestPayments(v, 5);
  return (
    <Panel title="Pembayaran terbaru" href="/admin/iuran" link="Lihat semua">
      {rows.length === 0 && <EmptyState icon={Wallet} title="Belum ada pembayaran" />}
      <ul>{rows.map((r) => {
        const p = v.player(r.playerId);
        return (
          <li key={r.id} className="flex items-center gap-3 border-t border-line py-2.5 first:border-t-0">
            <Avatar initials={p?.initials ?? "–"} photo={p?.photo} />
            <span className="min-w-0 flex-1"><Link href={`/admin/pemain/${r.playerId}`} className="t-medium block min-h-6 truncate leading-6 hover:underline">{p?.name}</Link><span className="t-caption block text-ink-2">{r.label} · {r.method}</span></span>
            <span className="shrink-0 text-right"><span className="t-medium block text-success">+{rupiah(r.amount)}</span><span className="t-caption block text-ink-2">{r.date === v.today ? "Hari ini" : tanggalPendek(r.date)}</span></span>
          </li>
        );
      })}</ul>
    </Panel>
  );
}

export function DuesTrend({ v }: { v: View }) {
  const rows = ledger(v).filter((r) => r.type === "in" && r.category === "Iuran");
  const data = lastMonths(v.period).map((m) => ({ m, value: rows.reduce((n, r) => (r.date.startsWith(m) ? n + r.amount : n), 0) }));
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <Card className="flex min-w-0 flex-col justify-between gap-4">
      <h2 className="t-h3 flex min-h-10 items-center">Iuran diterima, 6 bulan terakhir</h2>
      <ul className="flex h-[190px] items-end gap-3">{data.map((d) => (
        <li key={d.m} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
          <span className="t-caption-bold whitespace-nowrap">{(d.value / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })}<span className="sr-only"> juta rupiah</span></span>
          <span aria-hidden className={cn("w-full max-w-9 rounded-t-[4px]", d.m === v.period ? "bg-brand" : "bg-navy-700")} style={{ height: Math.max(4, (d.value / max) * 135) }} />
          <span className={cn("t-caption", d.m === v.period ? "text-brand-dark" : "text-ink-2")}>{bulanPendek(d.m)}</span>
        </li>
      ))}</ul>
      <p className="t-caption text-ink-2">Dalam juta rupiah. {bulanPendek(v.period)} sampai {tanggalBulan(v.today)}.</p>
    </Card>
  );
}

export function DuesStatus({ v }: { v: View }) {
  const s = duesSummary(v.invoices, v.period);
  const n = s.paid.count + s.pending.count + s.overdue.count;
  const parts = [
    { label: "Lunas", ...s.paid, dot: "bg-success", color: "var(--color-success)", href: "/admin/iuran/?status=paid" },
    { label: "Menunggu", ...s.pending, dot: "bg-warning", color: "var(--color-warning)", href: "/admin/iuran/?status=pending" },
    { label: "Terlambat", ...s.overdue, dot: "bg-danger", color: "var(--color-danger)", href: "/admin/iuran/?status=overdue" },
  ];
  const end = (i: number) => (parts.slice(0, i + 1).reduce((t, p) => t + p.count, 0) / Math.max(1, n)) * 100;
  const ring = parts.map((p, i) => `${p.color} ${i ? end(i - 1) : 0}% ${end(i)}%`).join(", ");
  return (
    <Panel title={`Status iuran ${bulanPendek(v.period)}`} href="/admin/iuran" link="Lihat tagihan">
      <div className="flex flex-1 items-center gap-5">
        <div aria-hidden className="flex size-32 shrink-0 items-center justify-center rounded-full" style={{ background: `conic-gradient(${ring})` }}>
          <div className="flex size-24 flex-col items-center justify-center rounded-full bg-surface"><span className="t-h1">{persen(s.paid.count / Math.max(1, n))}</span><span className="t-caption text-ink-2">lunas</span></div>
        </div>
        <ul className="min-w-0 flex-1">{parts.map((p) => (
          <li key={p.label}><Link href={p.href} className="flex items-start gap-2.5 rounded-control p-2 hover:bg-canvas"><span aria-hidden className={cn("mt-1 size-3 shrink-0 rounded-[3px]", p.dot)} /><span><span className="t-medium block">{p.label}</span><span className="t-caption block text-ink-2">{p.count} pemain · {rupiahRingkas(p.amount)}</span></span></Link></li>
        ))}</ul>
      </div>
    </Panel>
  );
}

export function LatestAnnouncements({ v }: { v: View }) {
  const rows = v.announcements.filter((a) => !a.scheduledFor).toSorted((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  return (
    <Panel title="Pengumuman terbaru" href="/admin/pengumuman" link="Buat pengumuman">
      {rows.length === 0 && <EmptyState title="Belum ada pengumuman"><ButtonLink variant="secondary" href="/admin/pengumuman">Buat pengumuman</ButtonLink></EmptyState>}
      <ul>{rows.map((a) => (
        <li key={a.id} className="border-t border-line py-2.5 first:border-t-0"><p className="t-medium">{a.title}</p><p className="t-caption text-ink-2">{tanggalBulan(a.date)} · {a.audience} · dibaca {a.read}/{a.total}</p><p className="t-small mt-1 line-clamp-2 text-ink-2">{a.body}</p></li>
      ))}</ul>
    </Panel>
  );
}
