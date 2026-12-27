"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { IconButton } from "@/components/ui/button";
import { periode } from "@/lib/format";

export function MonthSwitcher({ months, value, onChange }: { months: string[]; value: string; onChange: (month: string) => void }) {
  const at = months.indexOf(value);
  return (
    <div className="flex items-center gap-1">
      <IconButton label="Bulan sebelumnya" className="hover:bg-line disabled:opacity-40" disabled={at <= 0} onClick={() => onChange(months[at - 1])}><ChevronLeft size={18} strokeWidth={1.75} aria-hidden /></IconButton>
      <p className="t-h3 min-w-36 text-center" aria-live="polite">{periode(value)}</p>
      <IconButton label="Bulan berikutnya" className="hover:bg-line disabled:opacity-40" disabled={at >= months.length - 1} onClick={() => onChange(months[at + 1])}><ChevronRight size={18} strokeWidth={1.75} aria-hidden /></IconButton>
    </div>
  );
}
