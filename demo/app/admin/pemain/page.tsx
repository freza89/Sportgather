"use client";
import { ArrowDown, ArrowUp, ChevronRight, Search, Users } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AddPlayerDialog, MessageDialog, MoveDialog } from "@/components/features/player-dialogs";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Avatar, Badge, EmptyState, Note } from "@/components/ui/display";
import { Checkbox } from "@/components/ui/extra";
import { Chip } from "@/components/ui/nav";
import { Table } from "@/components/ui/table";
import { DOC_BADGE, invoiceBadge } from "@/lib/badges";
import { KU_LIST } from "@/lib/constants";
import { docsToReview } from "@/lib/docs";
import { usia } from "@/lib/format";
import { ageAt, kuLabel } from "@/lib/ku";
import type { Player } from "@/store/types";
import { useView } from "@/store/view";

const PER_PAGE = 25;
type SortKey = "name" | "age" | "team";

function PemainPage() {
  const v = useView();
  const router = useRouter();
  const params = useSearchParams();
  const [ku, setKu] = useState<string | null>(params.get("ku"));
  const [incomplete, setIncomplete] = useState(params.has("dokumen"));
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState<string[]>([]);
  const [dialog, setDialog] = useState<"add" | "message" | "move" | null>(null);

  const term = q.trim().toLowerCase();
  const digits = term.replace(/\D/g, "");
  const match = (p: Player) => {
    const g = v.guardian(p);
    return !term || p.name.toLowerCase().includes(term) || !!g?.name.toLowerCase().includes(term) || (digits.length >= 4 && !!g?.phone.replace(/\D/g, "").includes(digits));
  };
  const rows = v.active.filter((p) => (ku === null || String(v.ku(p)) === ku) && (!incomplete || p.documents !== "complete" || docsToReview(p).length > 0) && match(p));
  if (sort) {
    const val = (p: Player) => (sort.key === "name" ? p.name : sort.key === "age" ? p.dob : (v.team(p.teamId)?.name ?? "~"));
    rows.sort((a, b) => val(a).localeCompare(val(b)) * sort.dir * (sort.key === "age" ? -1 : 1));
  }
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const at = Math.min(page, pages - 1);
  const shown = rows.slice(at * PER_PAGE, (at + 1) * PER_PAGE);
  const picked = v.active.filter((p) => sel.includes(p.id));
  const reset = () => { setKu(null); setIncomplete(false); setQ(""); setPage(0); };
  const filter = (next: string | null) => { setKu(next); setPage(0); };
  const head = (key: SortKey, label: string) => (
    <button type="button" className="inline-flex h-10 items-center gap-1" aria-label={`Urutkan menurut ${label}`} onClick={() => setSort((s) => (s?.key !== key ? { key, dir: 1 } : s.dir === 1 ? { key, dir: -1 } : null))}>
      {label}{sort?.key === key && (sort.dir === 1 ? <ArrowUp size={14} aria-hidden /> : <ArrowDown size={14} aria-hidden />)}
    </button>
  );
  const graduated = v.active.some((p) => v.ku(p) === "lulus");

  return (
    <>
      <PageHeader title="Pemain" sub={`${v.active.length} pemain aktif · ${v.club.season.name}`}>
        <ButtonLink variant="secondary" href="/admin/pemain/impor">Impor Excel</ButtonLink>
        <Button onClick={() => setDialog("add")}>Tambah pemain</Button>
      </PageHeader>
      {!v.primary && <Note tone="warning">Belum ada kompetisi acuan, jadi KU memakai tanggal acuan bawaan. <Link href="/admin/musim" className="underline">Tambah kompetisi</Link></Note>}
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-wrap gap-x-2">
          <Chip active={ku === null && !incomplete} onClick={reset}>Semua ({v.active.length})</Chip>
          {KU_LIST.map((k) => <Chip key={k} active={ku === String(k)} onClick={() => filter(ku === String(k) ? null : String(k))}>KU{k}</Chip>)}
          {graduated && <Chip active={ku === "lulus"} onClick={() => filter(ku === "lulus" ? null : "lulus")}>Lulus akademi</Chip>}
          <Chip active={incomplete} onClick={() => { setIncomplete(!incomplete); setPage(0); }}>Dokumen belum lengkap</Chip>
        </div>
        <label className="flex h-10 w-[260px] shrink-0 items-center gap-2 rounded-control border border-line bg-surface px-3 text-ink-2 focus-within:outline-2 focus-within:outline-brand-dark">
          <Search size={18} strokeWidth={1.75} aria-hidden /><span className="sr-only">Cari di daftar pemain</span>
          <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Nama, orang tua, atau WA" className="t-small w-full bg-transparent text-ink outline-none placeholder:text-ink-3" />
        </label>
      </div>
      {picked.length > 0 && (
        <div className="flex items-center gap-3 rounded-control bg-brand-tint px-4 py-2">
          <span className="t-medium flex-1">{picked.length} pemain dipilih</span>
          <Button variant="secondary" onClick={() => setDialog("message")}>Kirim pesan</Button>
          <Button variant="secondary" onClick={() => setDialog("move")}>Pindah tim</Button>
          <Button variant="ghost" onClick={() => setSel([])}>Batal pilih</Button>
        </div>
      )}
      <Table
        caption="Daftar pemain"
        rows={shown}
        rowKey={(p) => p.id}
        onRowClick={(p) => router.push(`/admin/pemain/${p.id}`)}
        empty={v.active.length === 0
          ? <EmptyState icon={Users} title="Belum ada pemain" desc="Pindahkan data dari Excel atau tambah satu per satu."><ButtonLink href="/admin/pemain/impor">Impor Excel</ButtonLink><Button variant="secondary" onClick={() => setDialog("add")}>Tambah pemain</Button></EmptyState>
          : <EmptyState icon={Search} title="Tidak ada pemain yang cocok"><Button variant="secondary" onClick={reset}>Reset filter</Button></EmptyState>}
        columns={[
          { key: "c", width: 56, header: <Checkbox hideLabel label="Pilih semua di halaman ini" checked={shown.length > 0 && shown.every((p) => sel.includes(p.id))} onChange={(c) => setSel(c ? [...new Set([...sel, ...shown.map((p) => p.id)])] : sel.filter((id) => !shown.some((p) => p.id === id)))} />, cell: (p) => <span onClick={(e) => e.stopPropagation()}><Checkbox hideLabel label={`Pilih ${p.name}`} checked={sel.includes(p.id)} onChange={(c) => setSel(c ? [...sel, p.id] : sel.filter((x) => x !== p.id))} /></span> },
          { key: "p", header: head("name", "Pemain"), width: "26%", cell: (p) => <span className="flex items-center gap-2.5"><Avatar initials={p.initials} photo={p.photo} /><span><Link href={`/admin/pemain/${p.id}`} className="t-medium flex min-h-6 items-center hover:underline">{p.name}</Link><span className="t-caption text-ink-2">Orang tua terhubung</span></span></span> },
          { key: "u", header: head("age", "Usia di tgl acuan"), cell: (p) => usia(ageAt(p.dob, v.acuan)) },
          { key: "k", header: "KU", cell: (p) => <Badge tone="green">{kuLabel(v.ku(p))}</Badge> },
          { key: "t", header: head("team", "Tim"), cell: (p) => v.team(p.teamId)?.name ?? <span className="text-ink-2">Belum ada tim</span> },
          { key: "d", header: "Dokumen", cell: (p) => (docsToReview(p).length ? <Badge tone="info">Perlu diperiksa</Badge> : <Badge tone={DOC_BADGE[p.documents][0]}>{DOC_BADGE[p.documents][1]}</Badge>) },
          { key: "i", header: "Iuran Okt", cell: (p) => { const inv = v.currentInvoice(p.id); if (!inv) return <span className="text-ink-2">–</span>; const b = inv.note?.startsWith("Beasiswa") ? (["brand", inv.note] as const) : inv.status === "paid" ? (["success", "Lunas"] as const) : inv.status === "overdue" ? (["danger", "Terlambat"] as const) : invoiceBadge(inv, v.today); return <Badge tone={b[0]}>{b[1]}</Badge>; } },
          { key: "x", header: <span className="sr-only">Buka</span>, width: 48, cell: () => <ChevronRight size={18} strokeWidth={1.75} className="text-ink-2" aria-hidden /> },
        ]}
      />
      {rows.length > 0 && (
        <div className="flex items-center justify-between">
          <p className="t-small text-ink-2">Menampilkan {at * PER_PAGE + 1}–{at * PER_PAGE + shown.length} dari {rows.length}</p>
          <div className="flex gap-2"><Button variant="secondary" disabled={at === 0} onClick={() => setPage(at - 1)}>Sebelumnya</Button><Button variant="secondary" disabled={at >= pages - 1} onClick={() => setPage(at + 1)}>Berikutnya</Button></div>
        </div>
      )}
      {dialog === "add" && <AddPlayerDialog onClose={() => setDialog(null)} />}
      {dialog === "message" && <MessageDialog players={picked} onClose={() => { setDialog(null); setSel([]); }} />}
      {dialog === "move" && <MoveDialog players={picked} onClose={() => { setDialog(null); setSel([]); }} />}
    </>
  );
}

export default function Page() {
  return <Suspense><PemainPage /></Suspense>;
}
