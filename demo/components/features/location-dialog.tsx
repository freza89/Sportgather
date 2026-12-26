"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { useServerAction } from "@/lib/use-server-action";
import { wajib } from "@/lib/validasi";

export interface NewLocation { name: string; address: string; courts: number }

export function LocationDialog({ onClose, onSave }: { onClose: () => void; onSave: (l: NewLocation) => void }) {
  const [f, setF] = useState({ name: "", address: "", courts: "1" });
  const [touched, setTouched] = useState(false);
  const { loading, run } = useServerAction();
  const err = { name: wajib(f.name, "Nama lokasi"), address: wajib(f.address, "Alamat"), courts: Number(f.courts) >= 1 ? undefined : "Minimal 1 lapangan" };
  const submit = () => {
    setTouched(true);
    if (Object.values(err).some(Boolean)) return;
    void run(() => {
      onSave({ name: f.name.trim(), address: f.address.trim(), courts: Number(f.courts) });
      onClose();
    });
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Tambah lokasi" footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} onClick={submit}>Tambah lokasi</Button></>}>
      <div className="flex flex-col gap-4">
        <Input label="Nama lokasi" value={f.name} error={touched ? err.name : undefined} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <Input label="Alamat" value={f.address} error={touched ? err.address : undefined} onChange={(e) => setF({ ...f, address: e.target.value })} />
        <Input label="Jumlah lapangan" type="number" min={1} value={f.courts} error={touched ? err.courts : undefined} onChange={(e) => setF({ ...f, courts: e.target.value })} />
      </div>
    </Dialog>
  );
}
