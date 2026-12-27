"use client";
import { Copy, Landmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/display";
import { rupiah } from "@/lib/format";
import { toast } from "@/store/toast";
import type { BankAccount } from "@/store/types";

async function copy(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast(`${what} disalin`);
  } catch {
    toast("Gagal menyalin. Salin secara manual.", { tone: "warning" });
  }
}

function CopyRow({ label, value, raw }: { label: string; value: string; raw: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-line pt-2.5">
      <span className="min-w-0"><span className="t-caption block text-ink-2">{label}</span><span className="t-h3 block">{value}</span></span>
      <Button variant="secondary" aria-label={`Salin ${label.toLowerCase()}`} onClick={() => void copy(raw, label)}><Copy size={16} strokeWidth={1.75} aria-hidden /> Salin</Button>
    </div>
  );
}

/** Rekening klub dengan nomor utuh, hanya untuk orang tua. */
export function BankAccountCard({ bank, amount }: { bank: BankAccount; amount?: number }) {
  return (
    <Card className="flex shrink-0 flex-col gap-2.5 p-4">
      <span className="flex items-center gap-3"><Landmark size={20} strokeWidth={1.75} aria-hidden /><span><span className="t-h3 block">{bank.bank}</span><span className="t-caption text-ink-2">a.n. {bank.holder}</span></span></span>
      <CopyRow label="Nomor rekening" value={bank.number} raw={bank.number} />
      {amount !== undefined && <CopyRow label="Jumlah transfer" value={rupiah(amount)} raw={String(amount)} />}
    </Card>
  );
}
