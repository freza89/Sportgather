import { applyStock, STOCK_CHANGES, type StockChange } from "@/lib/inventory";
import { actor, useDemo } from "../index";
import type { Facility, InventoryItem } from "../types";

const log = (action: string, target: string) => useDemo.getState().addAudit({ actor: actor().name, action, target });
const patchItem = (id: string, fn: (i: InventoryItem) => InventoryItem) => useDemo.setState((s) => ({ inventory: s.inventory.map((i) => (i.id === id ? fn(i) : i)) }));

/** Jumlah lapangan di lokasi selalu mengikuti daftar fasilitasnya. */
const patchFacilities = (locationId: string, fn: (f: Facility[]) => Facility[]) =>
  useDemo.setState((s) => ({
    club: {
      ...s.club,
      locations: s.club.locations.map((l) => {
        if (l.id !== locationId) return l;
        const facilities = fn(l.facilities);
        return { ...l, facilities, courts: facilities.filter((f) => f.kind === "court").length };
      }),
    },
  }));

export function addFacility(locationId: string, f: Pick<Facility, "name" | "kind">) {
  patchFacilities(locationId, (all) => [...all, { ...f, id: `f_${crypto.randomUUID().slice(0, 8)}`, status: "ready" }]);
  log("Tambah fasilitas", f.name);
}
export function setRepair(locationId: string, f: Facility, note: string | null) {
  patchFacilities(locationId, (all) => all.map((x) => (x.id !== f.id ? x : { ...x, status: note ? "repair" : "ready", note: note ?? undefined, since: note ? useDemo.getState()._meta.today : undefined })));
  log(note ? "Fasilitas perlu perbaikan" : "Fasilitas siap dipakai", note ? `${f.name} · ${note}` : f.name);
}
export function removeFacility(locationId: string, f: Facility) {
  patchFacilities(locationId, (all) => all.filter((x) => x.id !== f.id));
  log("Hapus fasilitas", f.name);
}

export function saveItem(i: Pick<InventoryItem, "name" | "category" | "locationId" | "min"> & { id?: string; good: number }) {
  const { id, good, ...data } = i;
  if (id) patchItem(id, (x) => ({ ...x, ...data }));
  else useDemo.setState((s) => ({ inventory: [{ ...data, id: `inv_${crypto.randomUUID().slice(0, 8)}`, good, damaged: 0, loans: [] }, ...s.inventory] }));
  log(id ? "Ubah barang" : "Tambah barang", i.name);
}
export function removeItem(i: InventoryItem) {
  useDemo.setState((s) => ({ inventory: s.inventory.filter((x) => x.id !== i.id) }));
  log("Hapus barang", i.name);
}
export function changeStock(i: InventoryItem, kind: StockChange, qty: number, note: string) {
  patchItem(i.id, (x) => applyStock(x, kind, qty));
  log("Ubah stok", `${i.name} · ${STOCK_CHANGES.find((k) => k.value === kind)?.label} ${qty}${note ? ` · ${note}` : ""}`);
}
export function lendItem(i: InventoryItem, staffId: string, qty: number) {
  const s = useDemo.getState();
  patchItem(i.id, (x) => ({ ...x, loans: [...x.loans, { id: crypto.randomUUID(), staffId, qty, date: s._meta.today }] }));
  log("Pinjamkan barang", `${i.name} ${qty} · ${s.staff.find((u) => u.id === staffId)?.name}`);
}
/** Yang kembali rusak pindah dari stok baik ke stok rusak; sisanya tetap tercatat dipinjam. */
export function returnItem(i: InventoryItem, loanId: string, good: number, damaged: number) {
  patchItem(i.id, (x) => ({
    ...applyStock(x, "broken", damaged),
    loans: x.loans.flatMap((l) => (l.id !== loanId ? [l] : l.qty > good + damaged ? [{ ...l, qty: l.qty - good - damaged }] : [])),
  }));
  log("Barang kembali", `${i.name} ${good + damaged}${damaged ? ` · ${damaged} rusak` : ""}`);
}
