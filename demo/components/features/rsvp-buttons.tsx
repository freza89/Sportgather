"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form";
import { Sheet } from "@/components/ui/overlay";
import { tanggalPendek } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { rsvp } from "@/store/actions/schedule";
import { toast } from "@/store/toast";
import type { Rsvp, Session } from "@/store/types";

const LABEL = { yes: "Hadir", excused: "Izin", sick: "Sakit" } as const;

export function RsvpButtons({ session, playerId, childName, current, withSick }: { session: Session; playerId: string; childName: string; current: Rsvp["status"]; withSick?: boolean }) {
  const [ask, setAsk] = useState<"excused" | "sick" | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState<Rsvp["status"] | null>(null);
  const { loading, run } = useServerAction();
  const send = (status: "yes" | "excused" | "sick", why: string | null) => {
    setBusy(status);
    void run(() => {
      rsvp(session.id, playerId, status, why);
      toast(`RSVP ${childName}: ${LABEL[status]}`);
      setAsk(null);
      setReason("");
    });
  };
  const variant = (s: Rsvp["status"]) => (current === s || (current === "pending" && s === "yes") ? "primary" : "secondary");
  return (
    <>
      <div className="flex gap-2">
        <Button className="flex-1" variant={variant("yes")} aria-pressed={current === "yes"} loading={loading && busy === "yes"} onClick={() => send("yes", null)}>Hadir</Button>
        <Button className="flex-1" variant={variant("excused")} aria-pressed={current === "excused"} onClick={() => setAsk("excused")}>Izin</Button>
        {withSick && <Button className="flex-1" variant={variant("sick")} aria-pressed={current === "sick"} onClick={() => setAsk("sick")}>Sakit</Button>}
      </div>
      <Sheet open={ask !== null} onOpenChange={(o) => !o && setAsk(null)} title={ask === "sick" ? `${childName} sakit` : `Izin untuk ${childName}`} desc={`${tanggalPendek(session.date)} · ${session.start}. Pelatih langsung menerima kabar ini.`}>
        <div className="flex flex-col gap-4">
          <Textarea label="Alasan (opsional)" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={ask === "sick" ? "Contoh: demam sejak semalam" : "Contoh: acara keluarga"} />
          <Button block loading={loading} onClick={() => ask && send(ask, reason.trim() || null)}>Kirim {ask === "sick" ? "kabar sakit" : "izin"}</Button>
        </div>
      </Sheet>
    </>
  );
}
