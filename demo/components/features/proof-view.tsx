"use client";
import { FileText } from "lucide-react";
import { Dialog } from "@/components/ui/overlay";
import { rupiah } from "@/lib/format";
import type { Transaction } from "@/store/types";

export function ProofView({ row, onClose }: { row: Transaction | null; onClose: () => void }) {
  return (
    <Dialog open={!!row} onOpenChange={(o) => !o && onClose()} title="Bukti transaksi" desc={row ? `${row.desc} · ${rupiah(row.amount)}` : undefined}>
      <div className="flex h-72 flex-col items-center justify-center gap-3 rounded-control bg-canvas text-ink-2"><FileText size={40} strokeWidth={1.25} aria-hidden /><p className="t-medium">{row?.proof}</p><p className="t-small">Gambar contoh, bukan dokumen asli</p></div>
    </Dialog>
  );
}
