"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState, Note } from "@/components/ui/display";
import { Select } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { useServerAction } from "@/lib/use-server-action";
import { assignCoaches } from "@/store/actions/club";
import { toast } from "@/store/toast";
import type { View } from "@/store/view";

/** Menentukan pelatih kepala tiap tim. */
export function TeamCoachDialog({ v, onClose }: { v: View; onClose: () => void }) {
  const [pick, setPick] = useState<Record<string, string>>(() => Object.fromEntries(v.teams.map((t) => [t.id, t.coachId])));
  const { loading, run } = useServerAction();
  const changed = v.teams.filter((t) => pick[t.id] !== t.coachId);
  // Satu pelatih tidak bisa memimpin dua tim di jam yang sama.
  const clashes = v.teams.flatMap((a, i) => v.teams.slice(i + 1).flatMap((b) => {
    const slot = pick[a.id] === pick[b.id] && a.slots.find((s) => b.slots.includes(s));
    return slot ? [`${v.staffer(pick[a.id])?.name}: ${a.name} dan ${b.name} sama-sama ${slot}`] : [];
  }));
  const save = () => run(() => {
    assignCoaches(Object.fromEntries(changed.map((t) => [t.id, pick[t.id]])));
    toast(`Pelatih ${changed.length} tim diperbarui`);
    onClose();
  });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Atur pelatih tim" desc="Pelatih baru langsung melihat tim, jadwal, dan absensinya." footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} disabled={!changed.length} onClick={save}>Simpan</Button></>}>
      <div className="flex flex-col gap-4">
        {!v.teams.length && <EmptyState title="Belum ada tim" />}
        {v.teams.map((t) => (
          <Select key={t.id} label={`${t.name} · ${t.slots.join(" & ")}`} value={pick[t.id]} onChange={(e) => setPick({ ...pick, [t.id]: e.target.value })}>
            {v.staff.filter((u) => u.role === "coach" && (u.status !== "inactive" || u.id === t.coachId)).map((u) => <option key={u.id} value={u.id}>{u.name}{u.status === "active" ? "" : u.status === "inactive" ? " (nonaktif)" : " (belum bergabung)"}</option>)}
          </Select>
        ))}
        {clashes.length > 0 && <Note tone="warning">Jadwal bentrok. {clashes.join(". ")}.</Note>}
      </div>
    </Dialog>
  );
}
