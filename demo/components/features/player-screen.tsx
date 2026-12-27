"use client";
import { Check, FileText, MessageCircle, ShieldAlert, Star, X } from "lucide-react";
import { useState } from "react";
import { EditPlayerDialog, MessageDialog } from "./player-dialogs";
import { ReasonDialog } from "./reason-dialog";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, Note, ScoreDots } from "@/components/ui/display";
import { IconBox, KV } from "@/components/ui/extra";
import { Tabs } from "@/components/ui/nav";
import { Dialog } from "@/components/ui/overlay";
import { Table } from "@/components/ui/table";
import { DOC_BADGE, invoiceBadge } from "@/lib/badges";
import { cn } from "@/lib/cn";
import { docsToReview, DOCS, missingDocs } from "@/lib/docs";
import { hariTanggal, inisial, mingguDari, periode, persen, rupiah, tambahHari, tanggalBulan, tanggalSaja, usia } from "@/lib/format";
import { attendanceMarks } from "@/lib/history";
import { ageAt, kuLabel } from "@/lib/ku";
import { averageScore, nilai } from "@/lib/rapor";
import { useServerAction } from "@/lib/use-server-action";
import { invoiceLabel } from "@/store/actions/money";
import { reviewDocument } from "@/store/actions/people";
import { toast } from "@/store/toast";
import type { Player } from "@/store/types";
import { useView, type View } from "@/store/view";

type Tab = "ringkasan" | "kehadiran" | "skill" | "iuran" | "dokumen";
const TABS: { value: Tab; label: string }[] = [{ value: "ringkasan", label: "Ringkasan" }, { value: "kehadiran", label: "Kehadiran" }, { value: "skill", label: "Penilaian skill" }, { value: "iuran", label: "Iuran" }, { value: "dokumen", label: "Dokumen" }];

function Calendar({ p, v }: { p: Player; v: View }) {
  const marks = new Map(attendanceMarks(p, v.team(p.teamId), v).map((m) => [m.date, m.status]));
  if (!marks.size) return <Card><EmptyState title="Belum ada riwayat kehadiran" desc="Terisi setelah pelatih menyimpan absensi pertama." /></Card>;
  const first = mingguDari(tambahHari(v.today, -30))[0];
  const days = Array.from({ length: 42 }, (_, i) => tambahHari(first, i)).filter((d) => d <= mingguDari(v.today)[6]);
  const n = [...marks.values()].filter((m) => m === "H").length;
  return (
    <Card className="flex max-w-[640px] flex-col gap-4">
      <div className="flex justify-between"><h2 className="t-h3">30 hari terakhir</h2><span className="t-small text-ink-2">Hadir {n} dari {marks.size} latihan</span></div>
      <div className="grid grid-cols-7 gap-1.5">
        {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((h) => <span key={h} className="t-caption text-center text-ink-2">{h}</span>)}
        {days.map((d) => {
          const m = marks.get(d);
          return (
            <div key={d} className={cn("flex h-14 flex-col items-center justify-center gap-1 rounded-icon bg-canvas", d === v.today && "outline-1 outline-brand")}>
              <span className="t-caption">{hariTanggal(d).tgl === 1 || d === days[0] ? tanggalBulan(d) : hariTanggal(d).tgl}</span>
              {m === "H" ? <Check size={14} strokeWidth={2.5} className="text-success" aria-label="Hadir" /> : m ? <X size={14} strokeWidth={2.5} className="text-danger" aria-label="Tidak hadir" /> : <span className="h-3.5" />}
            </div>
          );
        })}
      </div>
      <p className="t-caption text-ink-2">Riwayat sebelum hari ini adalah data contoh.</p>
    </Card>
  );
}

export function PlayerScreen({ id }: { id: string }) {
  const v = useView();
  const [tab, setTab] = useState<Tab>("ringkasan");
  const [dialog, setDialog] = useState<"edit" | "message" | null>(null);
  const [doc, setDoc] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<string | null>(null);
  const { loading, run } = useServerAction();
  const p = v.player(id);
  if (!p) return <><PageHeader title="Profil pemain" /><Card><EmptyState title="Pemain tidak ditemukan" desc="Data mungkin sudah diatur ulang."><ButtonLink href="/admin/pemain">Ke daftar pemain</ButtonLink></EmptyState></Card></>;
  const team = v.team(p.teamId);
  const ku = v.ku(p);
  const reports = v.assessments.filter((a) => a.playerId === p.id).toSorted((a, b) => b.period.localeCompare(a.period));
  const last = reports[0];
  const inv = v.currentInvoice(p.id);
  const parents = v.guardians.filter((g) => p.guardianIds.includes(g.id));
  const actor = v.role === "owner" ? "Rizky Ramadhan" : "Dewi Lestari";
  const review = docsToReview(p);
  const notSent = missingDocs(p).filter((d) => !review.includes(d));
  const checking = !!doc && review.includes(doc);
  const open = (d: string) => { v.addAudit({ actor, action: "Lihat dokumen", target: `${d} · ${p.name}` }); setDoc(d); };
  const invoices = v.invoices.filter((i) => i.playerId === p.id);
  const past = v.paymentHistory.filter((h) => h.playerId === p.id && !h.id.startsWith("k-baru") && !invoices.some((i) => i.paidAt === h.date && i.amount === h.amount));

  return (
    <>
      <PageHeader title={p.name} sub={`${team?.name ?? "Belum ada tim"} · bergabung ${periode(p.joinedAt.slice(0, 7), true)}`}>
        <Button variant="secondary" onClick={() => setDialog("edit")}>Edit data</Button>
        <Button onClick={() => setDialog("message")}>Kirim pesan ke orang tua</Button>
      </PageHeader>
      {review.length > 0 && tab !== "dokumen" && <div className="flex items-center justify-between gap-4 rounded-control bg-brand-tint px-4 py-2"><span className="t-medium">{review.join(" dan ")} dari orang tua perlu diperiksa</span><Button onClick={() => setTab("dokumen")}>Periksa dokumen</Button></div>}
      {notSent.length > 0 && <Note tone="warning">Data belum lengkap: {notSent.join(" dan ")} belum diunggah.</Note>}
      <Card className="flex items-center gap-5">
        <Avatar initials={p.initials} photo={p.photo} size={72} />
        <div className="flex min-w-0 flex-1 flex-col gap-2"><p className="t-h1">{p.name}</p><div className="flex flex-wrap gap-2"><Badge tone="green">{kuLabel(ku)}</Badge><Badge>{p.position}</Badge><Badge>#{p.number}</Badge><Badge tone={DOC_BADGE[p.documents][0]}>{p.documents === "complete" ? "Dokumen lengkap" : DOC_BADGE[p.documents][1]}</Badge>{p.scholarship && <Badge tone="brand">Beasiswa {p.scholarship}%</Badge>}</div></div>
        <dl className="flex gap-12 pr-4">
          {[["Kehadiran 30 hr", p.attendance30d === null ? "–" : persen(p.attendance30d)], ["Rata-rata skill", last ? `${averageScore(last)} / 5` : "–"], [`Iuran`, inv ? (inv.status === "paid" ? "Lunas" : inv.status === "overdue" ? "Terlambat" : "Menunggu") : "–"]].map(([k, val]) => <div key={k}><dt className="t-caption text-ink-2">{k}</dt><dd className="t-h2">{val}</dd></div>)}
        </dl>
      </Card>
      <Tabs label="Profil pemain" tabs={TABS} value={tab} onChange={setTab} />
      {tab === "ringkasan" && (
        <div className="grid grid-cols-3 gap-5">
          <Card className="flex flex-col gap-3">
            <h2 className="t-h3">Data pemain</h2>
            <KV label="Tanggal lahir">{tanggalSaja(p.dob)}</KV>
            <KV label="Usia di tgl acuan">{usia(ageAt(p.dob, v.acuan))} ({tanggalSaja(v.acuan)})</KV>
            <KV label="Sekolah">{p.school}</KV>
            <KV label="Jenis kelamin">{p.sex === "M" ? "Laki-laki" : "Perempuan"}</KV>
          </Card>
          <Card className="flex flex-col gap-3">
            <h2 className="t-h3">Orang tua & kontak darurat</h2>
            {parents.map((g) => <div key={g.id} className="flex items-center gap-2.5"><Avatar initials={inisial(g.name)} photo={g.photo} /><span><span className="t-medium block">{g.name}</span><span className="t-caption text-ink-2">{g.phone}</span></span></div>)}
            {p.medical && <Note tone="danger" icon={ShieldAlert}>Riwayat medis: {p.medical}</Note>}
          </Card>
          <Card className="flex flex-col gap-3">
            <h2 className="t-h3">Penilaian terakhir{last && ` · ${periode(last.period, true)}`}</h2>
            {last ? <>{Object.entries(last.scores).map(([a, s]) => <div key={a} className="flex items-center justify-between"><span className="t-small text-ink-2">{a}</span><ScoreDots score={s} /></div>)}{last.note && <p className="t-small text-ink-2">“{last.note}” — {v.staffer(last.coachId)?.name}</p>}</> : <EmptyState icon={Star} title="Belum dinilai" />}
          </Card>
        </div>
      )}
      {tab === "kehadiran" && <Calendar p={p} v={v} />}
      {tab === "skill" && (reports.length ? (
        <Table caption="Riwayat penilaian" rows={reports} rowKey={(a) => a.period} columns={[
          { key: "p", header: "Periode", cell: (a) => periode(a.period) },
          ...v.skillAspects.map((s) => ({ key: s, header: s, cell: (a: (typeof reports)[number]) => (a.scores[s] === undefined ? "–" : <span>{nilai(a.scores[s])}{a.scores[s] > (a.prev[s] ?? 9) && <span className="text-success"> ▲<span className="sr-only">naik</span></span>}</span>) })),
          { key: "r", header: "Rata-rata", cell: (a) => <span className="t-medium">{averageScore(a)}</span> },
        ]} />
      ) : <Card><EmptyState icon={Star} title="Belum ada penilaian" desc="Pelatih mengisi penilaian dari aplikasi pelatih." /></Card>)}
      {tab === "iuran" && (
        <Table caption="Tagihan pemain" rowKey={(r) => r.id} empty={<EmptyState title="Belum ada tagihan" />} rows={[
          ...invoices.map((i) => ({ id: i.id, label: invoiceLabel(i), amount: i.amount, date: i.paidAt ?? i.due, paid: i.status === "paid", method: i.method, badge: invoiceBadge(i, v.today) })),
          ...past.map((h) => ({ id: h.id, label: h.label, amount: h.amount, date: h.date, paid: true, method: h.method as string | undefined, badge: ["success", "Lunas"] as const })),
        ]} columns={[
          { key: "l", header: "Tagihan", cell: (r) => <span className="t-medium">{r.label}</span> },
          { key: "a", header: "Nominal", align: "right", cell: (r) => rupiah(r.amount) },
          { key: "d", header: "Tanggal", cell: (r) => `${r.paid ? "Dibayar" : "Jatuh tempo"} ${tanggalSaja(r.date)}` },
          { key: "m", header: "Metode", cell: (r) => r.method ?? "–" },
          { key: "s", header: "Status", cell: (r) => <Badge tone={r.badge[0]}>{r.badge[1]}</Badge> },
        ]} />
      )}
      {tab === "dokumen" && (
        <Card className="flex max-w-[640px] flex-col gap-3">
          <Note>Dokumen anak hanya terlihat oleh owner & admin. Setiap akses dicatat di audit log.</Note>
          {DOCS.map((d) => {
            const sent = p.docUploads?.[d];
            const none = missingDocs(p).includes(d);
            const reviewing = sent?.status === "review";
            return (
              <div key={d} className="flex items-center gap-3 rounded-control bg-canvas px-3 py-2">
                <IconBox icon={FileText} tone="plain" /><span className="min-w-0 flex-1"><span className="t-medium block">{d}</span>{sent && <span className="t-caption block truncate text-ink-2">{reviewing ? `${sent.file} · dikirim ${tanggalSaja(sent.at)}` : `Kiriman ditolak: ${sent.reason}`}</span>}</span>
                {reviewing ? <Badge tone="info">Perlu diperiksa</Badge> : none ? <Badge tone="warning">Belum ada</Badge> : <Badge tone="success">Terverifikasi</Badge>}
                {reviewing ? <Button aria-label={`Periksa ${d}`} onClick={() => open(d)}>Periksa</Button> : none ? <Button variant="ghost" onClick={() => setDialog("message")}><MessageCircle size={18} strokeWidth={1.75} aria-hidden />Minta</Button> : <Button variant="ghost" onClick={() => open(d)}>Lihat</Button>}
              </div>
            );
          })}
        </Card>
      )}
      <Dialog open={!!doc} onOpenChange={(o) => !o && setDoc(null)} title={doc ?? ""} desc={`${p.name} · akses dicatat di audit log`}
        footer={checking && doc && <><Button variant="danger" disabled={loading} onClick={() => { setRejecting(doc); setDoc(null); }}>Tolak</Button><Button loading={loading} onClick={() => run(() => { reviewDocument(p.id, doc, actor); toast(`${doc} diverifikasi`); setDoc(null); })}>Verifikasi</Button></>}>
        <div className="flex h-72 flex-col items-center justify-center gap-3 rounded-control bg-canvas text-ink-2"><FileText size={40} strokeWidth={1.25} aria-hidden /><p className="t-small">Gambar contoh, bukan dokumen asli</p></div>
        {checking && <p className="t-small mt-3 text-ink-2">Cocokkan dengan data pemain: {p.name}, lahir {tanggalSaja(p.dob)}.</p>}
      </Dialog>
      <ReasonDialog open={!!rejecting} onOpenChange={(o) => !o && setRejecting(null)} title={`Tolak ${rejecting?.toLowerCase()}?`} desc="Orang tua menerima alasannya lewat WhatsApp dan bisa mengunggah ulang." label="Alasan penolakan" confirm="Tolak dokumen" onSubmit={(r) => { if (rejecting) reviewDocument(p.id, rejecting, actor, r); toast("Dokumen ditolak, orang tua diberi tahu", { tone: "info" }); }} />
      {dialog === "edit" && <EditPlayerDialog player={p} onClose={() => setDialog(null)} />}
      {dialog === "message" && <MessageDialog players={[p]} onClose={() => setDialog(null)} />}
    </>
  );
}
