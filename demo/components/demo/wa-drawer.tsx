"use client";
import { MessageSquare } from "lucide-react";
import { Avatar, Badge, EmptyState, type BadgeTone } from "@/components/ui/display";
import { Drawer } from "@/components/ui/overlay";
import { inisial, samarkanWa, tanggal } from "@/lib/format";
import { useDemo } from "@/store";
import type { WaKind } from "@/store/types";

const KIND: Record<WaKind, { label: string; tone: BadgeTone }> = {
  otp: { label: "OTP", tone: "info" },
  invite: { label: "Undangan", tone: "brand" },
  reminder: { label: "Pengingat", tone: "warning" },
  announcement: { label: "Pengumuman", tone: "green" },
  receipt: { label: "Kuitansi", tone: "success" },
  info: { label: "Info", tone: "neutral" },
};

export function WaDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const inbox = useDemo((s) => s.waInbox);
  return (
    <Drawer fullWindow open={open} onOpenChange={onOpenChange} title="WhatsApp (simulasi)" desc="Pesan yang diterima orang tua dan staf. Tidak ada yang benar-benar dikirim; pesan massal menampilkan contoh maksimal 5 penerima.">
      {inbox.length === 0 ? (
        <EmptyState icon={MessageSquare} title="Belum ada pesan" desc="Undangan, pengingat, dan kuitansi akan muncul di sini." />
      ) : (
        <ul className="flex flex-col gap-3.5">
          {inbox.map((m) => (
            <li key={m.id} className="flex flex-col gap-2.5 rounded-card border border-line p-4">
              <div className="flex items-center gap-2.5">
                <Avatar initials={inisial(m.toName)} />
                <div className="min-w-0 flex-1">
                  <p className="t-medium truncate">{m.toName}</p>
                  <p className="t-caption text-ink-2">{samarkanWa(m.to)}</p>
                </div>
                <Badge tone={KIND[m.kind].tone}>{KIND[m.kind].label}</Badge>
              </div>
              <p className="t-body rounded-control bg-brand-tint px-3.5 py-3 whitespace-pre-line">{m.text}</p>
              <p className="t-caption text-ink-2">{tanggal(m.at)} · {m.at.slice(11).replace(":", ".")}</p>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}
