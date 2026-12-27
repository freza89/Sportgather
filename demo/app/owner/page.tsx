"use client";
import { CheckCircle2, CheckSquare, Circle, CreditCard, Receipt, Wallet, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { OwnerFinance } from "@/components/features/owner-finance";
import { ActivityCard, PlayersCard, TeamPerformance } from "@/components/features/owner-overview";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, StatCard, type BadgeTone } from "@/components/ui/display";
import { BarChart, IconBox } from "@/components/ui/extra";
import { Table } from "@/components/ui/table";
import { sessionBadge } from "@/lib/badges";
import { KU_LIST } from "@/lib/constants";
import { downloadCsv } from "@/lib/csv";
import { balance, ledger, monthFlow } from "@/lib/finance";
import { namaDepan, periode, persen, rupiah, rupiahRingkas, tanggalSaja } from "@/lib/format";
import { attendanceRate, duesSummary } from "@/lib/stats";
import { toast } from "@/store/toast";
import { byTime, useView, type View } from "@/store/view";

const APPROVAL_WORD = { bank_change: "ganti rekening", play_down: "play-down KU", scholarship: "beasiswa", data_deletion: "hapus data" };

function attention(v: View, overdue: { count: number; amount: number }) {
  const items: { icon: LucideIcon; title: string; sub: string; cta: string; tone: BadgeTone; href: string }[] = [];
  const pend = v.pendingApprovals;
  if (pend.length) {
    const kinds = [...new Set(pend.map((a) => APPROVAL_WORD[a.type]))].join(", ");
    items.push({ icon: CheckSquare, title: `${pend.length} permintaan persetujuan`, sub: kinds[0].toUpperCase() + kinds.slice(1), cta: "Tinjau", tone: "warning", href: "/owner/persetujuan" });
  }
  if (v.proofs.length) items.push({ icon: Receipt, title: `${v.proofs.length} bukti transfer perlu dicek`, sub: `${rupiah(v.proofs.reduce((n, i) => n + i.amount, 0))} menunggu konfirmasi admin`, cta: "Cek", tone: "info", href: "/admin/iuran?status=proof" });
  if (overdue.count) items.push({ icon: Wallet, title: `${overdue.count} tagihan terlambat`, sub: "Pengingat H+7 terkirim otomatis", cta: "Lihat", tone: "danger", href: "/admin/iuran?status=overdue" });
  if (v.active.length >= v.club.plan.maxAthletes * 0.9) items.push({ icon: CreditCard, title: `Pemakaian ${v.active.length} / ${v.club.plan.maxAthletes} pemain`, sub: `Paket ${v.club.plan.name} hampir penuh`, cta: "Upgrade", tone: "info", href: "/owner/langganan" });
  return items;
}

const SETUP = [
  { label: "Lengkapi profil klub", href: "/owner/pengaturan", done: true },
  { label: "Tambah lokasi latihan", href: "/owner/pengaturan/?tab=lokasi" },
  { label: "Isi rekening penerimaan", href: "/owner/pengaturan/?tab=rekening" },
  { label: "Undang admin dan impor pemain", href: "/owner/staf" },
];

export default function DashboardPage() {
  const v = useView();
  const router = useRouter();
  const dues = duesSummary(v.invoices, v.period);
  const joined = v.active.filter((p) => p.joinedAt.slice(0, 7) === v.period).length;
  const att = attendanceRate(v.players);
  const sessions = v.sessions.filter((x) => x.date === v.today && x.type !== "holiday").toSorted(byTime);
  const owner = v.staffer(v.demoUsers.owner);
  const bars = KU_LIST.map((ku) => ({ key: String(ku), label: `KU${ku}`, value: v.active.filter((p) => v.ku(p) === ku).length }));
  const graduated = v.active.filter((p) => v.ku(p) === "lulus").length;
  if (graduated) bars.push({ key: "lulus", label: "Lulus", value: graduated });
  const isNew = v.active.length === 0;
  const items = attention(v, dues.overdue);
  const month = periode(v.period);

  const download = () => {
    const book = ledger(v);
    const flow = monthFlow(book, v.period);
    downloadCsv(`ringkasan-${v.period}.csv`, ["Indikator", "Nilai"], [
      ["Pemain aktif", v.active.length], ["Kehadiran 30 hari", persen(att)], ["Iuran terbayar", rupiah(dues.paid.amount)],
      ["Total iuran", rupiah(dues.total)], ["Tagihan terlambat", dues.overdue.count],
      ["Uang masuk", rupiah(flow.in)], ["Uang keluar", rupiah(flow.out)], ["Saldo klub", rupiah(balance(v, book))], ...bars.map((b) => [`Pemain ${b.label}`, b.value]),
    ]);
    toast("Laporan ringkasan diunduh");
  };

  return (
    <>
      <PageHeader title={`Selamat pagi, ${namaDepan(owner?.name ?? "")}`} sub={`Ringkasan ${v.club.name} · ${month}`}>
        <Button variant="secondary" onClick={download}>Unduh laporan</Button>
        <ButtonLink href="/owner/penyaluran">Lihat keuangan</ButtonLink>
      </PageHeader>

      <div className="grid grid-cols-4 gap-5">
        <Link href="/admin/pemain" className="rounded-card"><StatCard label="Pemain aktif" value={String(v.active.length)} hint={joined ? `+${joined} pemain bulan ini` : isNew ? "Belum ada pemain" : v.club.season.name} hintTone={joined ? "success" : "neutral"} /></Link>
        <Link href="/admin/tim" className="rounded-card"><StatCard label="Kehadiran 30 hari" value={isNew ? "–" : persen(att)} hint="Target ≥85%" hintTone={isNew ? "neutral" : att >= 0.85 ? "success" : "warning"} /></Link>
        <Link href="/admin/iuran" className="rounded-card"><StatCard label={`Iuran ${month.split(" ")[0]} terbayar`} value={isNew ? "–" : persen(dues.paidRate)} hint={isNew ? "Belum ada tagihan" : `${rupiahRingkas(dues.paid.amount)} dari ${rupiahRingkas(dues.total)}`} /></Link>
        <Link href="/admin/iuran?status=overdue" className="rounded-card"><StatCard label="Tagihan terlambat" value={String(dues.overdue.count)} hint={dues.overdue.count ? `${rupiahRingkas(dues.overdue.amount)} · perlu tindak lanjut` : "Tidak ada tunggakan"} hintTone={dues.overdue.count ? "danger" : "success"} /></Link>
      </div>

      <div className="grid grid-cols-2 gap-5">
        {isNew ? (
          <Card className="flex flex-col gap-3.5">
            <h2 className="t-h3">Siapkan klub Anda</h2>
            <p className="t-small text-ink-2">Empat langkah sebelum latihan pertama.</p>
            {SETUP.map((s) => (
              <Link key={s.label} href={s.href} className="t-medium flex items-center gap-3 rounded-control bg-canvas px-3.5 py-3">
                {s.done ? <CheckCircle2 size={20} strokeWidth={1.75} className="text-success" aria-label="Selesai" /> : <Circle size={20} strokeWidth={1.75} className="text-ink-3" aria-label="Belum" />}
                {s.label}
              </Link>
            ))}
          </Card>
        ) : (
          <Card className="flex flex-col justify-between gap-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="t-h3">Pemain aktif per KU</h2>
              {v.primary && <Badge tone="brand">Acuan: {v.primary.name.replace(" Bandung", "")} {tanggalSaja(v.primary.acuan)}</Badge>}
            </div>
            <BarChart data={bars} unit="pemain" onSelect={(ku) => router.push(`/admin/pemain?ku=${ku}`)} />
          </Card>
        )}
        <Card className="flex flex-col gap-3.5">
          <h2 className="t-h3">Perlu persetujuan & perhatian Anda</h2>
          {items.length === 0 && <EmptyState title="Semua beres" desc="Tidak ada yang perlu ditindaklanjuti." />}
          {items.map((i) => (
            <Link key={i.title} href={i.href} className="flex items-center gap-3 rounded-control bg-canvas p-3 hover:bg-line">
              <IconBox icon={i.icon} tone="plain" />
              <span className="min-w-0 flex-1">
                <span className="t-medium block">{i.title}</span>
                <span className="t-caption block text-ink-2">{i.sub}</span>
              </span>
              <Badge tone={i.tone}>{i.cta}</Badge>
            </Link>
          ))}
        </Card>
      </div>

      <OwnerFinance v={v} />

      <h2 className="t-h2">Sesi hari ini</h2>
      <Table
        caption="Sesi hari ini"
        rows={sessions}
        rowKey={(x) => x.id}
        empty={<EmptyState title="Tidak ada sesi hari ini" />}
        columns={[
          { key: "w", header: "Waktu", width: "12%", cell: (x) => `${x.start}–${x.end}` },
          { key: "t", header: "Tim", width: "26%", cell: (x) => { const t = v.team(x.teamId); return t && <span className="flex items-center gap-2.5"><Avatar initials={`K${String(t.ku).slice(-1)}`} /><span><Link href={`/admin/tim/${t.id}`} className="t-medium flex min-h-6 items-center hover:underline">{t.name}</Link><span className="t-caption text-ink-2">{v.members(t.id).length} pemain</span></span></span>; } },
          { key: "p", header: "Pelatih", cell: (x) => v.staffer(v.team(x.teamId)?.coachId ?? "")?.name },
          { key: "l", header: "Lokasi", cell: (x) => v.location(x.locationId)?.name },
          { key: "r", header: "RSVP", cell: (x) => { const c = v.rsvpCount(x.id); return [`${c.yes} hadir`, c.excused && `${c.excused} izin`, c.sick && `${c.sick} sakit`].filter(Boolean).join(" · "); } },
          { key: "a", header: "Absensi", cell: (x) => { const b = sessionBadge(x, v.attendance.filter((a) => a.sessionId === x.id && a.status === "H").length, false); return <Badge tone={b[0]}>{b[1]}</Badge>; } },
        ]}
      />

      {!isNew && (
        <div className="grid grid-cols-[3fr_2fr] items-start gap-5">
          <TeamPerformance v={v} />
          <div className="flex min-w-0 flex-col gap-5"><PlayersCard v={v} /><ActivityCard v={v} /></div>
        </div>
      )}
    </>
  );
}
