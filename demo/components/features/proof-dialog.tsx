"use client";
import { FileText } from "lucide-react";
import { useState } from "react";
import { ReasonDialog } from "./reason-dialog";
import { Button } from "@/components/ui/button";
import { Note } from "@/components/ui/display";
import { IconBox, KV } from "@/components/ui/extra";
import { Dialog } from "@/components/ui/overlay";
import { rupiah, samarkanRekening, tanggal } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { confirmTransfer, invoiceLabel, rejectProof } from "@/store/actions/money";
import { toast } from "@/store/toast";
import type { Invoice } from "@/store/types";
import type { View } from "@/store/view";

/** Admin mencocokkan bukti transfer dengan mutasi rekening klub. */
export function ProofDialog({ v, inv, onClose }: { v: View; inv: Invoice; onClose: () => void }) {
  const [rejecting, setRejecting] = useState(false);
  const { loading, run } = useServerAction();
  const bank = v.club.bankAccount;
  const player = v.player(inv.playerId);
  if (!inv.proof) return null;
  return (
    <>
      <Dialog open={!rejecting} onOpenChange={(o) => !o && !rejecting && onClose()} title="Cek bukti transfer" desc={`${player?.name} · ${invoiceLabel(inv)}`}
        footer={<><Button variant="danger" disabled={loading} onClick={() => setRejecting(true)}>Tolak bukti</Button><Button loading={loading} onClick={() => run(() => { confirmTransfer(inv.id); toast("Tagihan lunas, kuitansi terkirim"); onClose(); })}>Uang sudah masuk</Button></>}>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 rounded-control bg-canvas p-3"><IconBox icon={FileText} /><span className="min-w-0"><span className="t-medium block truncate">{inv.proof.file}</span><span className="t-caption text-ink-2">Demo: hanya nama file yang disimpan</span></span></div>
          <KV label="Jumlah tagihan"><span className="t-h2">{rupiah(inv.amount)}</span></KV>
          <KV label="Pengirim">{inv.proof.sender}</KV>
          <KV label="Tanggal kirim">{tanggal(inv.proof.at)}</KV>
          <KV label="Rekening tujuan">{bank.bank} {samarkanRekening(bank.last4)}</KV>
          <Note>Cocokkan jumlah dan nama pengirim dengan mutasi rekening klub sebelum menandai lunas.</Note>
        </div>
      </Dialog>
      <ReasonDialog open={rejecting} onOpenChange={(o) => !o && onClose()} title="Tolak bukti transfer?" desc="Orang tua menerima alasannya lewat WhatsApp dan bisa mengirim ulang." label="Alasan penolakan" confirm="Tolak bukti" onSubmit={(r) => { rejectProof(inv.id, r); toast("Bukti ditolak, orang tua diberi tahu", { tone: "info" }); }} />
    </>
  );
}
