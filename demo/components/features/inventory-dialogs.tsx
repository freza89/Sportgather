"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Note } from "@/components/ui/display";
import { Input, Select } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { available, ITEM_CATEGORIES, STOCK_CHANGES, stockLimit, type StockChange } from "@/lib/inventory";
import { useServerAction } from "@/lib/use-server-action";
import { wajib } from "@/lib/validasi";
import { changeStock, lendItem, returnItem, saveItem } from "@/store/actions/inventory";
import { toast } from "@/store/toast";
import type { InventoryItem, Loan } from "@/store/types";
import type { View } from "@/store/view";

const num = (s: string) => Number(s.replace(/\D/g, "").slice(0, 3));
function Qty({ label, value, onChange, error, hint }: { label: string; value: number; onChange: (n: number) => void; error?: string; hint?: string }) {
  return <Input label={label} inputMode="numeric" value={String(value)} error={error} hint={hint} onChange={(e) => onChange(num(e.target.value))} />;
}
const range = (n: number, max: number) => (n < 1 ? "Minimal 1" : n > max ? `Paling banyak ${max}` : undefined);

/** Kerangka bersama: tombol simpan memvalidasi, memuat, lalu menutup. */
function useForm(errors: (string | undefined)[], save: () => void, message: string, onClose: () => void) {
  const [touched, setTouched] = useState(false);
  const { loading, run } = useServerAction();
  const submit = () => {
    setTouched(true);
    if (!errors.some(Boolean)) void run(() => { save(); toast(message); onClose(); });
  };
  const footer = <><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} onClick={submit}>Simpan</Button></>;
  return { footer, show: (e?: string) => (touched ? e : undefined) };
}

export function ItemDialog({ v, item, onClose }: { v: View; item?: InventoryItem; onClose: () => void }) {
  const [f, setF] = useState({ name: item?.name ?? "", category: item?.category ?? "", locationId: item?.locationId ?? v.club.locations[0]?.id ?? "", good: item?.good ?? 1, min: item?.min ?? 0 });
  const same = v.inventory.some((i) => i.id !== item?.id && i.name.toLowerCase() === f.name.trim().toLowerCase());
  const err = { name: wajib(f.name, "Nama barang") ?? (same ? "Barang ini sudah ada" : undefined), category: f.category ? undefined : "Pilih kategori", good: item ? undefined : range(f.good, 999) };
  const { footer, show } = useForm(Object.values(err), () => saveItem({ ...f, id: item?.id, name: f.name.trim(), locationId: f.locationId || undefined }), item ? "Data barang disimpan" : "Barang ditambahkan", onClose);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={item ? "Ubah barang" : "Tambah barang"} footer={footer}>
      <div className="flex flex-col gap-4">
        <Input label="Nama barang" maxLength={50} value={f.name} error={show(err.name)} placeholder="Contoh: Bola basket ukuran 7" onChange={(e) => setF({ ...f, name: e.target.value })} />
        <Select label="Kategori" value={f.category} error={show(err.category)} onChange={(e) => setF({ ...f, category: e.target.value })}><option value="" disabled>Pilih kategori</option>{ITEM_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select>
        <Select label="Disimpan di" value={f.locationId} onChange={(e) => setF({ ...f, locationId: e.target.value })}>{v.club.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}<option value="">Tempat lain</option></Select>
        <div className="grid grid-cols-2 gap-3">
          {!item && <Qty label="Jumlah" value={f.good} error={show(err.good)} onChange={(good) => setF({ ...f, good })} />}
          <Qty label="Jumlah minimal" value={f.min} hint="Diberi tanda bila kurang dari ini" onChange={(min) => setF({ ...f, min })} />
        </div>
      </div>
    </Dialog>
  );
}

export function StockDialog({ item, onClose }: { item: InventoryItem; onClose: () => void }) {
  const [kind, setKind] = useState<StockChange>("in");
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const err = range(qty, stockLimit(item, kind));
  const { footer, show } = useForm([err], () => changeStock(item, kind, qty, note.trim()), "Stok diperbarui", onClose);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Ubah stok" desc={`${item.name} · ${available(item)} tersedia · ${item.damaged} rusak`} footer={footer}>
      <div className="flex flex-col gap-4">
        <Select label="Perubahan" value={kind} onChange={(e) => setKind(e.target.value as StockChange)}>{STOCK_CHANGES.map((k) => <option key={k.value} value={k.value} disabled={stockLimit(item, k.value) === 0}>{k.label}</option>)}</Select>
        <Qty label="Jumlah" value={qty} error={show(err)} onChange={setQty} />
        <Input label="Catatan (opsional)" maxLength={80} value={note} onChange={(e) => setNote(e.target.value)} />
        {kind === "in" && <Note>Bila barang ini dibeli, catat juga pengeluaran dan notanya di Kas Klub.</Note>}
      </div>
    </Dialog>
  );
}

export function LendDialog({ v, item, onClose }: { v: View; item: InventoryItem; onClose: () => void }) {
  const coaches = v.staff.filter((u) => u.role === "coach" && u.status === "active");
  const [staffId, setStaffId] = useState("");
  const [qty, setQty] = useState(1);
  const err = { staff: staffId ? undefined : "Pilih peminjam", qty: range(qty, available(item)) };
  const { footer, show } = useForm(Object.values(err), () => lendItem(item, staffId, qty), "Peminjaman dicatat", onClose);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Pinjamkan barang" desc={`${item.name} · ${available(item)} tersedia`} footer={footer}>
      <div className="flex flex-col gap-4">
        <Select label="Peminjam" value={staffId} error={show(err.staff)} onChange={(e) => setStaffId(e.target.value)}><option value="" disabled>Pilih pelatih</option>{coaches.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</Select>
        <Qty label="Jumlah" value={qty} error={show(err.qty)} onChange={setQty} />
      </div>
    </Dialog>
  );
}

export function ReturnDialog({ v, item, loan, onClose }: { v: View; item: InventoryItem; loan: Loan; onClose: () => void }) {
  const [good, setGood] = useState(loan.qty);
  const [damaged, setDamaged] = useState(0);
  const err = range(good + damaged, loan.qty);
  const left = loan.qty - good - damaged;
  const { footer, show } = useForm([err], () => returnItem(item, loan.id, good, damaged), "Pengembalian dicatat", onClose);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Terima pengembalian" desc={`${item.name} · ${loan.qty} dipinjam ${v.staffer(loan.staffId)?.name ?? ""}`} footer={footer}>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3"><Qty label="Kembali baik" value={good} error={show(err && `Total: ${err.toLowerCase()}`)} onChange={setGood} /><Qty label="Kembali rusak" value={damaged} onChange={setDamaged} /></div>
        {left > 0 && left < loan.qty && <Note tone="warning">{left} barang lagi tetap tercatat dipinjam.</Note>}
      </div>
    </Dialog>
  );
}
