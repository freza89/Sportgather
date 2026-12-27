"use client";
import type { ReactNode } from "react";
import { ClubLogo } from "@/components/features/club-logo";
import { cn } from "@/lib/cn";
import { tanggalPanjang } from "@/lib/format";
import { useDemo } from "@/store";
import { usePrint } from "@/store/print";
import { Logo } from "@/components/ui/display";

/** Saat lembar cetak aktif, hanya lembar itu yang tercetak. */
export function PrintArea({ children }: { children: ReactNode }) {
  const sheet = usePrint((s) => s.sheet);
  const club = useDemo((s) => s.club);
  const today = useDemo((s) => s._meta.today);
  return (
    <>
      <div className={cn(sheet && "print:hidden")}>{children}</div>
      {sheet && (
        <section aria-hidden className="hidden flex-col gap-5 bg-surface p-8 print:flex">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 [print-color-adjust:exact]"><ClubLogo club={club} size={56} /><div><p className="t-h3">{club.name}</p><p className="t-caption text-ink-2">{[club.address, club.phone, club.email].filter(Boolean).join(" · ")}</p></div></div>
            <Logo />
          </div>
          <div>
            <h1 className="t-h1">{sheet.title}</h1>
            <p className="t-small text-ink-2">{sheet.sub}</p>
          </div>
          {sheet.summary && <dl className="flex flex-col">{sheet.summary.map(([label, value]) => <div key={label} className="flex break-inside-avoid justify-between border-b border-line py-1.5"><dt className="t-small text-ink-2">{label}</dt><dd className="t-medium">{value}</dd></div>)}</dl>}
          <table className="w-full border-collapse text-left">
            <thead>
              <tr>{sheet.headers.map((h, i) => <th key={i} className="t-caption-bold border-b border-ink-3 py-2 pr-3">{h}</th>)}</tr>
            </thead>
            <tbody>
              {sheet.rows.map((r, i) => (
                <tr key={i} className="break-inside-avoid">{r.map((c, j) => <td key={j} className="t-small border-b border-line py-2 pr-3">{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
          <p className="t-caption text-ink-2">Dicetak {tanggalPanjang(today)}. Data demo, bukan dokumen resmi.</p>
        </section>
      )}
    </>
  );
}
