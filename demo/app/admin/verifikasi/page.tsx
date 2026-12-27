"use client";
import { CheckCircle2, FileText, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { ReasonDialog } from "@/components/features/reason-dialog";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, Note } from "@/components/ui/display";
import { Checkbox, KV, RowCard } from "@/components/ui/extra";
import { Select, Textarea } from "@/components/ui/form";
import { Chip } from "@/components/ui/nav";
import { Dialog } from "@/components/ui/overlay";
import { inisial, tanggalSaja } from "@/lib/format";
import { kuFor, kuLabel } from "@/lib/ku";
import { useServerAction } from "@/lib/use-server-action";
import { atPlanLimit } from "@/store/actions/club";
import { approveRegistration, rejectRegistration, requestRevision } from "@/store/actions/people";
import { actor } from "@/store";
import { toast } from "@/store/toast";
import type { Registration } from "@/store/types";
import { useView } from "@/store/view";

const STATUS = { pending: ["info", "Baru"], revision: ["warning", "Perlu revisi"], approved: ["success", "Disetujui"], rejected: ["danger", "Ditolak"] } as const;

function ApproveDialog({ r, onClose }: { r: Registration; onClose: () => void }) {
  const v = useView();
  const ku = kuFor(r.dob, v.acuan, v.kuRule);
  const teams = v.teams.filter((t) => t.ku === ku).map((t) => ({ t, n: v.members(t.id).length }));
  const [teamId, setTeamId] = useState(teams.find((x) => x.n < x.t.quota)?.t.id ?? "");
  const { loading, run } = useServerAction();
  const issues = r.docs.filter((d) => d.tone !== "success");
  const [ok, setOk] = useState(issues.length === 0);
  const full = atPlanLimit();
  const submit = () => run(() => {
    approveRegistration(r.id, teamId || null);
    toast(`${r.child} diterima${teamId ? ` di ${v.team(teamId)?.name}` : ""}. WhatsApp terkirim ke ${r.guardian}`);
    onClose();
  });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={`Setujui ${r.child}`} desc="Pemain baru dibuat dan tagihan pendaftaran dikirim ke orang tua." footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} disabled={!ok || full} onClick={submit}>Setujui & kirim tagihan</Button></>}>
      <div className="flex flex-col gap-4">
        {full && <Note tone="danger">Batas {v.club.plan.maxAthletes} atlet paket {v.club.plan.name} sudah penuh.</Note>}
        <Select label={`Tim ${kuLabel(ku)}`} value={teamId} onChange={(e) => setTeamId(e.target.value)}>
          <option value="">Tentukan tim nanti</option>
          {teams.map(({ t, n }) => <option key={t.id} value={t.id} disabled={n >= t.quota}>{t.name} ({n}/{t.quota}{n >= t.quota ? ", penuh" : ""})</option>)}
        </Select>
        {issues.length > 0 && (
          <>
            <Note tone="warning">{issues.map((d) => `${d.type}: ${d.check.toLowerCase()}`).join("; ")}. Pemain tercatat dengan dokumen belum lengkap.</Note>
            <Checkbox label="Tetap setujui, dokumen menyusul" checked={ok} onChange={setOk} />
          </>
        )}
      </div>
    </Dialog>
  );
}

function RevisionDialog({ r, onClose }: { r: Registration; onClose: () => void }) {
  const [docs, setDocs] = useState(r.docs.filter((d) => d.tone !== "success").map((d) => d.type));
  const [note, setNote] = useState("");
  const { loading, run } = useServerAction();
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Minta revisi dokumen" desc={r.child} footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} disabled={!docs.length || !note.trim()} onClick={() => run(() => { requestRevision(r.id, docs, note.trim()); toast(`Permintaan revisi terkirim ke ${r.guardian}`); onClose(); })}>Kirim lewat WhatsApp</Button></>}>
      <div className="flex flex-col gap-3">
        <fieldset><legend className="t-caption-bold text-ink-2">Dokumen yang perlu diunggah ulang</legend>
          {r.docs.map((d) => <Checkbox key={d.type} label={d.type} checked={docs.includes(d.type)} onChange={(c) => setDocs(c ? [...docs, d.type] : docs.filter((x) => x !== d.type))} />)}
        </fieldset>
        <Textarea label="Catatan untuk orang tua" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Contoh: Foto buram, mohon foto ulang dengan latar polos." />
      </div>
    </Dialog>
  );
}

export default function VerifikasiPage() {
  const v = useView();
  const [tab, setTab] = useState<"pending" | "revision" | "approved">("pending");
  const [picked, setPicked] = useState<string | null>(null);
  const [dialog, setDialog] = useState<"approve" | "revision" | "reject" | null>(null);
  const of = (t: typeof tab) => v.registrations.filter((r) => r.status === t || (t === "approved" && r.status === "rejected"));
  const list = of(tab);
  const r = list.find((x) => x.id === picked) ?? list[0];
  const ku = r && kuLabel(kuFor(r.dob, v.acuan, v.kuRule));
  const pending = of("pending").length;
  const viewDoc = (type: string) => { v.addAudit({ actor: actor().name, action: "Lihat dokumen", target: `${type} · ${r?.child}` }); toast("Akses dokumen dicatat di audit log", { tone: "info" }); };

  return (
    <>
      <PageHeader title="Verifikasi pendaftar" sub={pending ? `${pending} pendaftar baru menunggu verifikasi dokumen` : "Tidak ada pendaftar yang menunggu"} />
      <div className="flex gap-2">
        <Chip active={tab === "pending"} onClick={() => setTab("pending")}>Menunggu ({pending})</Chip>
        <Chip active={tab === "revision"} onClick={() => setTab("revision")}>Perlu revisi ({of("revision").length})</Chip>
        <Chip active={tab === "approved"} onClick={() => setTab("approved")}>Selesai{of("approved").length ? ` (${of("approved").length})` : ""}</Chip>
      </div>
      {!r ? (
        <Card><EmptyState icon={CheckCircle2} title={tab === "pending" ? "Semua pendaftar sudah diverifikasi" : tab === "revision" ? "Tidak ada yang perlu revisi" : "Belum ada yang selesai diproses"} /></Card>
      ) : (
        <div className="flex items-start gap-6">
          <div className="flex w-[380px] shrink-0 flex-col gap-2.5">
            {list.map((x) => <RowCard key={x.id} selected={x.id === r.id} chevron={false} onClick={() => setPicked(x.id)} lead={<Avatar initials={inisial(x.child)} size={36} />} title={x.child} sub={`Daftar via ${x.via} · ${x.submittedAgo}`} right={<Badge tone={STATUS[x.status][0]}>{STATUS[x.status][1]}</Badge>} />)}
          </div>
          <Card className="flex min-w-0 flex-1 flex-col gap-5 p-6">
            <div className="flex items-center justify-between gap-4"><h2 className="t-h2">{r.child}</h2><Badge tone="green">KU otomatis: {ku}</Badge></div>
            <div className="grid grid-cols-2 gap-5">
              <div className="flex flex-col gap-2.5">
                <h3 className="t-caption-bold text-ink-2 uppercase">Formulir</h3>
                <KV label="Nama lengkap">{r.child}</KV>
                <KV label="Tanggal lahir">{tanggalSaja(r.dob)}</KV>
                <KV label="Orang tua">{r.guardian} · {r.phone}</KV>
                {r.school && <KV label="Sekolah">{r.school}</KV>}
                <KV label="Riwayat medis">{r.medical}</KV>
              </div>
              <div className="flex flex-col gap-2.5">
                <h3 className="t-caption-bold text-ink-2 uppercase">Dokumen</h3>
                {r.docs.map((d) => (
                  <button key={d.type} type="button" onClick={() => viewDoc(d.type)} className="flex h-11 items-center gap-3 rounded-control bg-canvas px-3 text-left hover:bg-line">
                    <FileText size={18} strokeWidth={1.75} className="text-ink-2" aria-hidden /><span className="t-medium flex-1">{d.type}</span><Badge tone={d.tone}>{d.check}</Badge>
                  </button>
                ))}
              </div>
            </div>
            {r.note && <Note tone={r.status === "rejected" ? "danger" : "warning"}>Catatan admin: {r.note}</Note>}
            <Note icon={ShieldCheck}>Dokumen anak hanya terlihat oleh owner & admin. Akses ini dicatat di audit log.</Note>
            {(r.status === "pending" || r.status === "revision") && (
              <div className="flex justify-end gap-3">
                <Button variant="ghost" className="mr-auto" onClick={() => setDialog("reject")}>Tolak</Button>
                <Button variant="secondary" onClick={() => setDialog("revision")}>{r.docs.some((d) => d.type === "Pas foto" && d.tone !== "success") ? "Minta revisi foto" : "Minta revisi"}</Button>
                <Button onClick={() => setDialog("approve")}>Setujui & masukkan ke {ku}</Button>
              </div>
            )}
          </Card>
          {dialog === "approve" && <ApproveDialog r={r} onClose={() => setDialog(null)} />}
          {dialog === "revision" && <RevisionDialog r={r} onClose={() => setDialog(null)} />}
          <ReasonDialog open={dialog === "reject"} onOpenChange={(o) => !o && setDialog(null)} title={`Tolak ${r.child}?`} confirm="Tolak pendaftar" onSubmit={(reason) => { rejectRegistration(r.id, reason); toast("Pendaftar ditolak", { tone: "info" }); }} />
        </div>
      )}
    </>
  );
}
