"use client";
import { MapPin, Wrench } from "lucide-react";
import { useState } from "react";
import { ReasonDialog } from "@/components/features/reason-dialog";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState, Note } from "@/components/ui/display";
import { IconBox, MoreMenu } from "@/components/ui/extra";
import { Input, Select } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { tanggalBulan } from "@/lib/format";
import { sessionsAhead } from "@/lib/inventory";
import { useServerAction } from "@/lib/use-server-action";
import { wajib } from "@/lib/validasi";
import { addFacility, removeFacility, setRepair } from "@/store/actions/inventory";
import { toast } from "@/store/toast";
import type { Facility, Location } from "@/store/types";
import type { View } from "@/store/view";

function FacilityDialog({ location, onClose }: { location: Location; onClose: () => void }) {
  const [name, setName] = useState("");
  const [kind, setKind] = useState<Facility["kind"]>("court");
  const [touched, setTouched] = useState(false);
  const { loading, run } = useServerAction();
  const same = location.facilities.some((f) => f.name.toLowerCase() === name.trim().toLowerCase());
  const err = wajib(name, "Nama fasilitas") ?? (same ? "Nama ini sudah ada di lokasi yang sama" : undefined);
  const submit = () => {
    setTouched(true);
    if (!err) void run(() => { addFacility(location.id, { name: name.trim(), kind }); toast("Fasilitas ditambahkan"); onClose(); });
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Tambah fasilitas" desc={location.name} footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} onClick={submit}>Simpan</Button></>}>
      <div className="flex flex-col gap-4">
        <Select label="Jenis" value={kind} onChange={(e) => setKind(e.target.value as Facility["kind"])}><option value="court">Lapangan</option><option value="support">Fasilitas pendukung</option></Select>
        <Input label="Nama fasilitas" maxLength={40} value={name} error={touched ? err : undefined} placeholder={kind === "court" ? "Contoh: Lapangan 3" : "Contoh: Ruang ganti"} onChange={(e) => setName(e.target.value)} />
      </div>
    </Dialog>
  );
}

export function FacilitiesTab({ v }: { v: View }) {
  const [adding, setAdding] = useState<Location | null>(null);
  const [broken, setBroken] = useState<{ location: Location; f: Facility } | null>(null);
  const { run } = useServerAction();
  if (v.club.locations.length === 0) return <Card><EmptyState icon={MapPin} title="Belum ada lokasi latihan" desc="Owner menambahkan lokasi di Pengaturan Klub. Setelah itu fasilitasnya bisa Anda kelola di sini." /></Card>;
  return (
    <div className="grid grid-cols-2 items-start gap-5">
      {v.club.locations.map((l) => {
        const ahead = sessionsAhead(v, l.id);
        const teams = v.teams.filter((t) => t.locationId === l.id).length;
        const courtDown = l.facilities.some((f) => f.kind === "court" && f.status === "repair");
        return (
          <Card key={l.id} className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div><h2 className="t-h3 flex items-center gap-2">{l.name}{l.inactive && <Badge>Nonaktif</Badge>}</h2><p className="t-caption text-ink-2">{l.address}</p><p className="t-caption text-ink-2">{l.courts} lapangan · {teams} tim · {ahead} sesi dalam 7 hari</p></div>
              <Button variant="ghost" aria-label={`Tambah fasilitas di ${l.name}`} onClick={() => setAdding(l)}>Tambah fasilitas</Button>
            </div>
            {courtDown && ahead > 0 && <Note tone="warning">Ada lapangan yang diperbaiki, sementara {ahead} sesi sudah dijadwalkan di lokasi ini. Jadwal tidak berubah otomatis.</Note>}
            {l.facilities.map((f) => {
              const lastCourt = f.kind === "court" && l.courts <= 1;
              return (
                <div key={f.id} className="flex items-center gap-3 rounded-control bg-canvas p-3">
                  <IconBox icon={f.status === "repair" ? Wrench : MapPin} tone={f.status === "repair" ? "danger" : "green"} />
                  <span className="min-w-0 flex-1"><span className="t-medium block">{f.name}</span><span className="t-caption block text-ink-2">{f.note ? `${f.note}${f.since ? ` · sejak ${tanggalBulan(f.since)}` : ""}` : f.kind === "court" ? "Lapangan" : "Fasilitas pendukung"}</span></span>
                  <Badge tone={f.status === "repair" ? "warning" : "success"}>{f.status === "repair" ? "Diperbaiki" : "Siap dipakai"}</Badge>
                  <MoreMenu label={`Aksi untuk ${f.name}, ${l.name}`} items={[
                    f.status === "repair"
                      ? { label: "Tandai siap dipakai", onSelect: () => void run(() => { setRepair(l.id, f, null); toast(`${f.name} siap dipakai`); }) }
                      : { label: "Tandai diperbaiki", onSelect: () => setBroken({ location: l, f }) },
                    { label: lastCourt ? "Hapus (lapangan terakhir)" : "Hapus", danger: true, disabled: lastCourt, onSelect: () => void run(() => { removeFacility(l.id, f); toast("Fasilitas dihapus", { tone: "info" }); }) },
                  ]} />
                </div>
              );
            })}
          </Card>
        );
      })}
      {adding && <FacilityDialog location={adding} onClose={() => setAdding(null)} />}
      <ReasonDialog open={!!broken} onOpenChange={(o) => !o && setBroken(null)} title={`Tandai ${broken?.f.name ?? ""} diperbaiki`} desc={broken?.location.name} label="Apa yang rusak?" confirm="Tandai diperbaiki" variant="primary" onSubmit={(note) => { if (broken) { setRepair(broken.location.id, broken.f, note); toast(`${broken.f.name} ditandai diperbaiki`); } }} />
    </div>
  );
}
