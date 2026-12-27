"use client";
import { ArrowDownLeft, ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";
import { Badge, Card, ProgressBar } from "@/components/ui/display";
import { IconBox } from "@/components/ui/extra";
import { Table } from "@/components/ui/table";
import { recentActivity } from "@/lib/activity";
import { bulanPendek, persen, rupiahRingkas } from "@/lib/format";
import { attendanceRate, duesSummary } from "@/lib/stats";
import type { View } from "@/store/view";

const ICON = { in: ArrowDownLeft, out: ArrowUpRight, other: Check };

export function TeamPerformance({ v }: { v: View }) {
  const rows = v.teams.map((t) => {
    const players = v.active.filter((p) => p.teamId === t.id);
    const ids = new Set(players.map((p) => p.id));
    return { ...t, count: players.length, att: players.some((p) => p.attendance30d !== null) ? attendanceRate(players) : null, dues: duesSummary(v.invoices.filter((i) => ids.has(i.playerId)), v.period) };
  });
  return (
    <div className="flex min-w-0 flex-col gap-3.5">
      <h2 className="t-h2">Performa tim</h2>
      <Table caption="Performa tim" rows={rows} rowKey={(t) => t.id} columns={[
        { key: "t", header: "Tim", width: "32%", cell: (t) => <span><Link href={`/admin/tim/${t.id}`} className="t-medium flex min-h-6 items-center hover:underline">{t.name}</Link><span className="t-caption text-ink-2">{v.staffer(t.coachId)?.name ?? "Belum ada pelatih"}</span></span> },
        { key: "p", header: "Pemain", cell: (t) => `${t.count} / ${t.quota}` },
        { key: "a", header: "Kehadiran", cell: (t) => (t.att === null ? "–" : <Badge tone={t.att >= 0.85 ? "success" : "warning"}>{persen(t.att)}</Badge>) },
        { key: "i", header: `Iuran ${bulanPendek(v.period)} terbayar`, cell: (t) => (t.dues.total ? <span><span className="t-medium block">{persen(t.dues.paidRate)}</span><span className="t-caption text-ink-2">{rupiahRingkas(t.dues.paid.amount)} dari {rupiahRingkas(t.dues.total)}</span></span> : "–") },
      ]} />
    </div>
  );
}

export function PlayersCard({ v }: { v: View }) {
  const dues = duesSummary(v.invoices, v.period);
  const cells = [
    { label: "Pendaftar menunggu", value: v.registrations.filter((r) => r.status === "pending").length, href: "/admin/verifikasi" },
    { label: `Bergabung ${bulanPendek(v.period)}`, value: v.active.filter((p) => p.joinedAt.startsWith(v.period)).length, href: "/admin/pemain" },
    { label: "Tidak aktif", value: v.players.length - v.active.length },
  ];
  return (
    <Card className="flex flex-col gap-4">
      <h2 className="t-h3">Pemain & pendaftar</h2>
      <div className="grid grid-cols-3 gap-2.5">
        {cells.map((c) => {
          const body = <><span className="t-h2 block">{c.value}</span><span className="t-caption block text-ink-2">{c.label}</span></>;
          return c.href ? <Link key={c.label} href={c.href} className="rounded-control bg-canvas p-3 hover:bg-line">{body}</Link> : <div key={c.label} className="rounded-control bg-canvas p-3">{body}</div>;
        })}
      </div>
      <div className="flex flex-col gap-2"><div className="flex justify-between"><span className="t-small">Tagihan {bulanPendek(v.period)} terbayar</span><span className="t-medium">{persen(dues.paidRate)}</span></div><ProgressBar tone="brand" value={Math.round(dues.paidRate * 100)} max={100} label="Tagihan terbayar" /></div>
    </Card>
  );
}

export function ActivityCard({ v }: { v: View }) {
  return (
    <Card className="flex flex-col gap-1">
      <h2 className="t-h3">Aktivitas terbaru</h2>
      <ul>{recentActivity(v).map((a) => (
        <li key={a.id} className="flex items-center gap-3 border-t border-line py-2.5 first:border-t-0">
          <IconBox icon={ICON[a.kind]} tone={a.kind === "in" ? "success" : "plain"} />
          <span className="min-w-0 flex-1"><span className="t-medium block">{a.title}</span><span className="t-caption block text-ink-2">{a.sub}</span></span>
          <span className="t-caption shrink-0 text-ink-2">{a.when}</span>
        </li>
      ))}</ul>
    </Card>
  );
}
