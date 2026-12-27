"use client";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/ui/display";
import { Chip } from "@/components/ui/nav";
import { Drawer, Sheet } from "@/components/ui/overlay";
import { tanggalPendek } from "@/lib/format";
import { useDemo } from "@/store";
import type { Role } from "@/store/types";

const KINDS = ["Semua", "Jadwal", "Pembayaran", "Klub"] as const;
type Kind = (typeof KINDS)[number];
/** Jenis notifikasi orang tua dibaca dari halaman tujuannya. */
const kindOf = (href: string): Kind => (/^\/ortu\/(bayar|kuitansi|pembayaran)/.test(href) ? "Pembayaran" : href.startsWith("/ortu/jadwal") ? "Jadwal" : "Klub");

export function NotificationBell({ role }: { role: Role }) {
  const all = useDemo((s) => s.notifications);
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<Kind>("Semua");
  const empty = useDemo((s) => s.emptyStateDemo);
  const items = empty ? [] : all.filter((n) => n.role === role);
  const shown = role === "parent" && kind !== "Semua" ? items.filter((n) => kindOf(n.href) === kind) : items;
  const unread = items.filter((n) => !n.read).length;
  const Panel = role === "coach" || role === "parent" ? Sheet : Drawer;
  const change = (o: boolean) => {
    setOpen(o);
    if (!o) useDemo.getState().markNotificationsRead(role);
  };
  return (
    <>
      <button type="button" aria-label={`Notifikasi, ${unread} belum dibaca`} onClick={() => setOpen(true)} className="relative flex size-10 shrink-0 items-center justify-center rounded-control border border-line bg-surface hover:bg-canvas">
        <Bell size={18} strokeWidth={1.75} aria-hidden />
        {unread > 0 && <span className="absolute top-2 right-2 size-2.5 rounded-full border-2 border-surface bg-danger" />}
      </button>
      <Panel open={open} onOpenChange={change} title="Notifikasi">
        {role === "parent" && <div role="group" aria-label="Jenis notifikasi" className="flex gap-2">{KINDS.map((k) => <Chip key={k} active={k === kind} onClick={() => setKind(k)}>{k}</Chip>)}</div>}
        {shown.length === 0 ? (
          <EmptyState icon={Bell} title="Belum ada notifikasi" desc={role === "parent" ? "Kabar dari klub muncul di sini." : "Kabar baru dari peran lain muncul di sini."} />
        ) : (
          <ul className="flex flex-col">
            {shown.map((n) => (
              <li key={n.id} className="border-t border-line first:border-t-0">
                <Link href={n.href} onClick={() => change(false)} className="flex items-start gap-3 py-3 hover:bg-canvas">
                  <span className={`mt-1.5 size-2 shrink-0 rounded-full ${n.read ? "bg-line" : "bg-brand"}`} />
                  <span>
                    <span className="t-medium block">{n.text}</span>
                    <span className="t-caption text-ink-2">{tanggalPendek(n.at)} · {n.at.slice(11).replace(":", ".")}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
