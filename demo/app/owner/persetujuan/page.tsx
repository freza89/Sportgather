"use client";
import { CheckCircle2, Landmark, Layers, ShieldCheck, Trash2, Wallet, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { OtpDialog, sendOtp } from "@/components/demo/otp-dialog";
import { ReasonDialog } from "@/components/features/reason-dialog";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState, Note } from "@/components/ui/display";
import { CompareBox, IconBox, RowCard } from "@/components/ui/extra";
import { Chip } from "@/components/ui/nav";
import { APPROVAL_KIND } from "@/lib/badges";
import { rupiah, samarkanRekening } from "@/lib/format";
import { kuLabel } from "@/lib/ku";
import { useServerAction } from "@/lib/use-server-action";
import { approve, reject, undoDecision } from "@/store/actions/club";
import { toast } from "@/store/toast";
import type { Approval } from "@/store/types";
import { useView, type View } from "@/store/view";

const ICON: Record<Approval["type"], LucideIcon> = { bank_change: Landmark, play_down: Layers, scholarship: Wallet, data_deletion: Trash2 };
const NOTE: Record<Approval["type"], string> = {
  bank_change: "Setelah disetujui, penyaluran dana ditahan sampai rekening baru selesai diverifikasi (1–2 hari kerja).",
  play_down: "Play-down hanya untuk sesi latihan dan tidak berlaku di kompetisi resmi.",
  scholarship: "Potongan berlaku mulai tagihan berikutnya. Tagihan yang sudah terbit tidak berubah.",
  data_deletion: "Setelah disetujui, data dihapus dalam 14 hari sesuai UU PDP dan tidak bisa dikembalikan.",
};
const CTA: Record<Approval["type"], string> = { bank_change: "Setujui ganti rekening", play_down: "Setujui play-down", scholarship: "Setujui beasiswa", data_deletion: "Setujui penghapusan" };
const STATUS = { pending: ["warning", "Menunggu"], approved: ["success", "Disetujui"], rejected: ["danger", "Ditolak"] } as const;

function Comparison({ a, v }: { a: Approval; v: View }) {
  const p = a.playerId ? v.player(a.playerId) : undefined;
  if (a.type === "bank_change" && a.from && a.to) {
    return (
      <>
        <CompareBox label="Rekening saat ini" title={`${a.from.bank} ${samarkanRekening(a.from.last4)}`} sub={`a.n. ${a.from.holder}`} badge={["success", "Terverifikasi"]} />
        <CompareBox label="Rekening baru" title={`${a.to.bank} ${samarkanRekening(a.to.last4)}`} sub={`a.n. ${a.to.holder}`} badge={a.to.nameMatch ? ["success", "Nama pemilik cocok"] : ["danger", "Nama pemilik tidak cocok"]} />
      </>
    );
  }
  if (a.type === "play_down") {
    const to = v.team(a.toTeamId);
    return (
      <>
        <CompareBox label="Tim saat ini" title={v.team(p?.teamId)?.name ?? "Belum ada tim"} sub={p ? `KU pemain: ${kuLabel(v.ku(p))}` : ""} />
        <CompareBox label="Tim latihan tujuan" title={to?.name ?? "–"} sub={to ? `${v.members(to.id).length} dari ${to.quota} pemain` : ""} badge={["info", "Hanya sesi latihan"]} />
      </>
    );
  }
  if (a.type === "scholarship") {
    const amount = v.pkg(v.team(p?.teamId)?.fee ?? "")?.amount ?? 0;
    return (
      <>
        <CompareBox label="Iuran saat ini" title={`${rupiah(amount)} / bulan`} sub={v.team(p?.teamId)?.name ?? ""} />
        <CompareBox label="Setelah beasiswa 50%" title={`${rupiah(amount / 2)} / bulan`} sub={`Selama ${v.club.season.name}`} badge={["brand", "Potongan 50%"]} />
      </>
    );
  }
  return <CompareBox label="Data yang dihapus" title={p?.name ?? "–"} sub={a.detail ?? ""} />;
}

export default function PersetujuanPage() {
  const v = useView();
  const [tab, setTab] = useState<Approval["status"]>("pending");
  const [picked, setPicked] = useState<string | null>(null);
  const [otp, setOtp] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const { loading, run } = useServerAction();
  const count = (s: Approval["status"]) => v.approvals.filter((a) => a.status === s).length;
  const list = v.approvals.filter((a) => a.status === tab);
  const a = list.find((x) => x.id === picked) ?? list[0];
  const owner = v.staffer(v.demoUsers.owner);

  const undo = (x: Approval) => (x.type === "bank_change" ? undefined : { label: "Urungkan", onClick: () => undoDecision(x.id) });
  const doApprove = (x: Approval) => {
    approve(x.id);
    toast(x.type === "bank_change" ? "Rekening diganti, penyaluran ditahan sampai terverifikasi" : "Permintaan disetujui", { action: undo(x) });
  };
  const start = () => {
    if (!a) return;
    if (a.type !== "bank_change") return void run(() => doApprove(a));
    if (owner) sendOtp(owner.phone, owner.name, "739204", "menyetujui ganti rekening");
    setOtp(true);
  };

  return (
    <>
      <PageHeader title="Persetujuan" sub={v.pendingApprovals.length ? `${v.pendingApprovals.length} permintaan menunggu keputusan Anda` : "Tidak ada permintaan yang menunggu"} />
      <div className="flex gap-2">
        <Chip active={tab === "pending"} onClick={() => setTab("pending")}>Menunggu ({count("pending")})</Chip>
        <Chip active={tab === "approved"} onClick={() => setTab("approved")}>Disetujui{count("approved") ? ` (${count("approved")})` : ""}</Chip>
        <Chip active={tab === "rejected"} onClick={() => setTab("rejected")}>Ditolak{count("rejected") ? ` (${count("rejected")})` : ""}</Chip>
      </div>
      {!a ? (
        <Card><EmptyState icon={CheckCircle2} title={tab === "pending" ? "Tidak ada permintaan menunggu" : tab === "approved" ? "Belum ada yang disetujui" : "Belum ada yang ditolak"} desc={tab === "pending" ? "Permintaan dari admin, pelatih, dan orang tua muncul di sini." : undefined} /></Card>
      ) : (
        <div className="flex items-start gap-6">
          <div className="flex w-[420px] shrink-0 flex-col gap-2.5">
            {list.map((x) => (
              <RowCard key={x.id} selected={x.id === a.id} chevron={false} onClick={() => setPicked(x.id)} lead={<IconBox icon={ICON[x.type]} />} title={x.title} sub={`Diajukan ${x.by.replace(/ \(.*/, "")} · ${x.ago}`} right={<Badge tone="brand">{APPROVAL_KIND[x.type]}</Badge>} />
            ))}
          </div>
          <Card className="flex min-w-0 flex-1 flex-col gap-4 p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="t-h2">{a.title}</h2>
                <p className="t-caption text-ink-2">Diajukan oleh {a.by} · {a.ago}</p>
              </div>
              <Badge tone={STATUS[a.status][0]}>{STATUS[a.status][1]}</Badge>
            </div>
            <div className="flex gap-4"><Comparison a={a} v={v} /></div>
            {a.detail && a.type !== "data_deletion" && <p className="t-body">{a.detail}</p>}
            <div className="flex flex-col gap-1.5">
              <p className="t-caption-bold text-ink-2">Alasan</p>
              <p className="t-body">{a.reason}</p>
            </div>
            {a.rejectReason && <Note tone="danger">Alasan penolakan: {a.rejectReason}</Note>}
            {a.status === "pending" && (
              <>
                <Note tone="warning" icon={ShieldCheck}>{NOTE[a.type]}</Note>
                <div className="flex justify-end gap-3">
                  <Button variant="danger" onClick={() => setRejecting(true)}>Tolak</Button>
                  <Button loading={loading} onClick={start}>{CTA[a.type]}</Button>
                </div>
              </>
            )}
          </Card>
        </div>
      )}
      {a && (
        <>
          <OtpDialog open={otp} onOpenChange={setOtp} phone={owner?.phone ?? ""} purpose="menyetujui ganti rekening" onVerified={() => doApprove(a)} />
          <ReasonDialog open={rejecting} onOpenChange={setRejecting} title="Tolak permintaan?" desc={a.title} label="Alasan penolakan" confirm="Tolak permintaan" onSubmit={(r) => { reject(a.id, r); toast("Permintaan ditolak", { tone: "info", action: undo(a) }); }} />
        </>
      )}
    </>
  );
}
