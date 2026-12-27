"use client";
import { ArrowLeftRight, ClipboardCheck, FileText, Lock, Star, Users, Wallet, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/display";
import { IconBox } from "@/components/ui/extra";
import { Input, Select } from "@/components/ui/form";
import { DOC_BADGE, invoiceBadge } from "@/lib/badges";
import { KU_LIST } from "@/lib/constants";
import { downloadCsv, type Cell } from "@/lib/csv";
import { ledger } from "@/lib/finance";
import { periode, persen, rentang, tanggalSaja, usia } from "@/lib/format";
import { ageAt, kuLabel } from "@/lib/ku";
import { averageScore, nilai } from "@/lib/rapor";
import { useServerAction } from "@/lib/use-server-action";
import { invoiceLabel } from "@/store/actions/money";
import { printSheet } from "@/store/print";
import { toast } from "@/store/toast";
import type { Player } from "@/store/types";
import { useView, type View } from "@/store/view";

interface Filter { from: string; to: string; team: string; ku: string }
interface Report { id: string; title: string; desc: string; icon: LucideIcon; owner?: boolean; build: (v: View, players: Player[], f: Filter) => [string[], Cell[][]] }

const REPORTS: Report[] = [
  { id: "pemain-per-ku", title: "Daftar pemain per KU", desc: "Nama, tgl lahir, KU, tim — untuk pendaftaran kompetisi", icon: Users, build: (v, ps) => [["KU", "Nama", "Tgl lahir", "Usia di tgl acuan", "Tim", "Dokumen"], ps.toSorted((a, b) => (Number(v.ku(a)) || 99) - (Number(v.ku(b)) || 99) || a.name.localeCompare(b.name)).map((p) => [kuLabel(v.ku(p)), p.name, tanggalSaja(p.dob), usia(ageAt(p.dob, v.acuan)), v.team(p.teamId)?.name ?? "Belum ada tim", DOC_BADGE[p.documents][1]])] },
  { id: "kehadiran", title: "Rekap kehadiran", desc: "Per pemain dan tim, 30 hari terakhir", icon: ClipboardCheck, build: (v, ps) => [["Nama", "Tim", "Kehadiran 30 hari"], ps.filter((p) => p.teamId).map((p) => [p.name, v.team(p.teamId)?.name, p.attendance30d === null ? "Belum ada" : persen(p.attendance30d)])] },
  { id: "iuran", title: "Rekap iuran", desc: "Tagihan, terbayar, terlambat, tunai vs transfer", icon: Wallet, build: (v, ps, f) => { const ids = new Set(ps.map((p) => p.id)); return [["Nama", "Tagihan", "Nominal", "Jatuh tempo", "Status", "Metode"], v.invoices.filter((i) => ids.has(i.playerId) && i.due >= f.from && i.due <= f.to).map((i) => [v.player(i.playerId)?.name, invoiceLabel(i), i.amount, tanggalSaja(i.due), invoiceBadge(i, v.today)[1], i.method ?? ""])]; } },
  { id: "buku-kas", title: "Buku kas", desc: "Uang masuk dan keluar klub", icon: ArrowLeftRight, owner: true, build: (v, _, f) => [["Tanggal", "Keterangan", "Kategori", "Metode", "Masuk", "Keluar"], ledger(v).filter((r) => r.date >= f.from && r.date <= f.to).map((r) => [tanggalSaja(r.date), r.desc, r.category, r.method, r.type === "in" ? r.amount : "", r.type === "out" ? r.amount : ""])] },
  { id: "rapor", title: "Rapor perkembangan", desc: "Rekap bulanan penilaian skill per pemain", icon: Star, build: (v, ps) => { const ids = new Set(ps.map((p) => p.id)); return [["Nama", "Periode", ...v.skillAspects, "Rata-rata"], v.assessments.filter((a) => ids.has(a.playerId)).map((a) => [v.player(a.playerId)?.name, periode(a.period), ...v.skillAspects.map((s) => a.scores[s] === undefined ? "" : nilai(a.scores[s])), averageScore(a)])]; } },
  { id: "audit-log", title: "Audit log", desc: "Akses dokumen & perubahan sensitif", icon: FileText, owner: true, build: (v) => [["Waktu", "Pelaku", "Aksi", "Objek"], v.auditLog.map((a) => [a.at.replace("T", " "), a.actor, a.action, a.target])] },
];

export default function LaporanPage() {
  const v = useView();
  const [f, setF] = useState<Filter>({ from: "2027-10-01", to: "2027-10-31", team: "", ku: "" });
  const [busy, setBusy] = useState("");
  const { loading, run } = useServerAction();
  const bad = f.to < f.from ? "Tanggal akhir harus setelah tanggal awal" : undefined;
  const players = v.active.filter((p) => (!f.team || p.teamId === f.team) && (!f.ku || String(v.ku(p)) === f.ku));
  const make = (r: Report, kind: "csv" | "pdf") => {
    const [headers, rows] = r.build(v, players, f);
    if (!rows.length) return toast("Tidak ada data untuk filter ini", { tone: "warning" });
    setBusy(r.id + kind);
    if (kind === "pdf") toast("Menyiapkan file…", { tone: "info" });
    void run(() => {
      if (kind === "csv") { downloadCsv(`${r.id}-${f.from}_${f.to}.csv`, headers, rows); toast(`${r.title} diunduh (${rows.length} baris)`); }
      else printSheet({ title: r.title, sub: rentang(f.from, f.to), headers, rows });
    });
  };
  return (
    <>
      <PageHeader title="Laporan" sub="Ekspor data untuk owner, sponsor, atau penyelenggara kompetisi" />
      <div className="grid grid-cols-3 gap-5">
        {REPORTS.map((r) => {
          const locked = r.owner && v.role !== "owner";
          return (
            <Card key={r.id} className="flex flex-col items-start gap-3">
              <div className="flex w-full items-start justify-between"><IconBox icon={r.icon} size={42} />{locked && <Badge><Lock size={14} strokeWidth={1.75} className="mr-1" aria-hidden />Khusus owner</Badge>}</div>
              <h2 className="t-h3">{r.title}</h2>
              <p className="t-small flex-1 text-ink-2">{r.desc}</p>
              <div className="flex gap-2"><Button variant="secondary" aria-label={`Unduh ${r.title} untuk Excel`} disabled={locked || !!bad} loading={loading && busy === `${r.id}csv`} onClick={() => make(r, "csv")}>Excel</Button><Button variant="ghost" aria-label={`Unduh ${r.title} sebagai PDF`} disabled={locked || !!bad} loading={loading && busy === `${r.id}pdf`} onClick={() => make(r, "pdf")}>PDF</Button></div>
            </Card>
          );
        })}
      </div>
      <Card className="flex flex-col gap-3.5">
        <h2 className="t-h3">Periode & filter</h2>
        <div className="grid grid-cols-4 gap-4">
          <Input label="Dari" type="date" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} />
          <Input label="Sampai" type="date" value={f.to} error={bad} onChange={(e) => setF({ ...f, to: e.target.value })} />
          <Select label="Tim" value={f.team} onChange={(e) => setF({ ...f, team: e.target.value })}><option value="">Semua tim</option>{v.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>
          <Select label="KU" value={f.ku} onChange={(e) => setF({ ...f, ku: e.target.value })}><option value="">Semua KU</option>{KU_LIST.map((k) => <option key={k} value={k}>KU{k}</option>)}</Select>
        </div>
        <p className="t-caption text-ink-2">{players.length} pemain cocok dengan filter. Periode dipakai untuk rekap iuran dan buku kas.</p>
      </Card>
    </>
  );
}
