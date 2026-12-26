"use client";
import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/display";
import { invoiceBadge } from "@/lib/badges";
import { rupiah } from "@/lib/format";
import { useView } from "@/store/view";

export function GlobalSearch() {
  const v = useView();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const term = q.trim().toLowerCase();
  const players = term.length < 2 ? [] : v.active.filter((p) => p.name.toLowerCase().includes(term) || v.guardian(p)?.name.toLowerCase().includes(term)).slice(0, 5);
  const teams = term.length < 2 ? [] : v.teams.filter((t) => t.name.toLowerCase().includes(term)).slice(0, 4);
  const close = () => {
    setOpen(false);
    setQ("");
  };
  const row = "flex items-center justify-between gap-3 rounded-icon px-3 py-2 hover:bg-canvas";
  return (
    <div className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <label className="flex h-10 w-[380px] items-center gap-2.5 rounded-control bg-canvas px-3 text-ink-2 focus-within:outline-2 focus-within:outline-brand-dark">
        <Search size={18} strokeWidth={1.75} aria-hidden />
        <span className="sr-only">Cari pemain, tim, atau tagihan</span>
        <input type="search" value={q} onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true); }} placeholder="Cari pemain, tim, atau tagihan…" className="t-body w-full bg-transparent text-ink outline-none placeholder:text-ink-3" />
      </label>
      {open && term.length >= 2 && (
        <div className="absolute top-full left-0 z-50 mt-2 w-[440px] rounded-control border border-line bg-surface p-2">
          {players.length + teams.length === 0 && <p className="t-small px-3 py-2 text-ink-2">Tidak ada hasil untuk “{q}”.</p>}
          {teams.map((t) => (
            <Link key={t.id} href={`/admin/tim/${t.id}`} onClick={close} className={row}>
              <span className="t-medium">{t.name}</span><span className="t-caption text-ink-2">Tim</span>
            </Link>
          ))}
          {players.map((p) => {
            const inv = v.currentInvoice(p.id);
            const b = inv && invoiceBadge(inv, v.today);
            return (
              <Link key={p.id} href={`/admin/pemain/${p.id}`} onClick={close} className={row}>
                <span><span className="t-medium block">{p.name}</span><span className="t-caption text-ink-2">{v.guardian(p)?.name}</span></span>
                {inv && b && <span className="flex items-center gap-2"><span className="t-caption text-ink-2">{rupiah(inv.amount)}</span><Badge tone={b[0]}>{b[1]}</Badge></span>}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
