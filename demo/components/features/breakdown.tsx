"use client";
import { Card } from "@/components/ui/display";
import { cn } from "@/lib/cn";
import { byCategory, sumOf, type LedgerRow } from "@/lib/finance";
import { persen, rupiah } from "@/lib/format";

/** Rincian per kategori, terbesar di atas. Klik kategori untuk melihat transaksinya. */
export function Breakdown({ title, type, rows, onPick }: { title: string; type: "in" | "out"; rows: LedgerRow[]; onPick: (category: string) => void }) {
  const items = byCategory(rows, type);
  const total = sumOf(rows, type);
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between"><h2 className="t-h3">{title}</h2><span className="t-medium">{rupiah(total)}</span></div>
      {!items.length && <p className="t-small py-4 text-ink-2">Belum ada catatan di bulan ini.</p>}
      <ul className="flex flex-col gap-1">
        {items.map((c) => (
          <li key={c.name}>
            <button type="button" onClick={() => onPick(c.name)} aria-label={`${c.name} ${rupiah(c.amount)}. Lihat transaksi`} className="-mx-2 flex w-[calc(100%+16px)] flex-col gap-1.5 rounded-control p-2 text-left hover:bg-canvas">
              <span className="flex w-full justify-between gap-3"><span className="t-small">{c.name}</span><span className="t-small text-ink-2">{rupiah(c.amount)} · {persen(c.amount / total)}</span></span>
              <span className="h-2 w-full overflow-hidden rounded-full bg-line"><span className={cn("block h-full rounded-full", type === "in" ? "bg-brand" : "bg-navy-700")} style={{ width: `${(c.amount / items[0].amount) * 100}%` }} /></span>
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
