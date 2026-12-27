"use client";
import { Package } from "lucide-react";
import { useState } from "react";
import { ItemDialog, LendDialog, ReturnDialog, StockDialog } from "@/components/features/inventory-dialogs";
import { Button } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, StatCard } from "@/components/ui/display";
import { MoreMenu } from "@/components/ui/extra";
import { Input, Select } from "@/components/ui/form";
import { Table } from "@/components/ui/table";
import { tanggalBulan } from "@/lib/format";
import { available, isLow, ITEM_CATEGORIES, onLoan } from "@/lib/inventory";
import { useServerAction } from "@/lib/use-server-action";
import { removeItem } from "@/store/actions/inventory";
import { toast } from "@/store/toast";
import type { InventoryItem, Loan } from "@/store/types";
import type { View } from "@/store/view";

type Open = { kind: "edit" | "stock" | "lend"; item: InventoryItem } | { kind: "return"; item: InventoryItem; loan: Loan };

export function InventoryTab({ v, onAdd }: { v: View; onAdd: () => void }) {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState<Open | null>(null);
  const { run } = useServerAction();
  const items = v.inventory;
  if (items.length === 0) return <Card><EmptyState icon={Package} title="Belum ada barang" desc="Catat bola, rompi, cone, dan perlengkapan lain supaya jumlah dan peminjamnya jelas."><Button onClick={onAdd}>Tambah barang</Button></EmptyState></Card>;
  const sum = (fn: (i: InventoryItem) => number) => items.reduce((n, i) => n + fn(i), 0);
  const low = items.filter(isLow).length;
  const loans = items.flatMap((item) => item.loans.map((loan) => ({ item, loan }))).sort((a, b) => a.loan.date.localeCompare(b.loan.date));
  const rows = items.filter((i) => i.name.toLowerCase().includes(q.trim().toLowerCase()) && (!category || i.category === category) && (!status || (status === "low" ? isLow(i) : i.damaged > 0)));
  const close = () => setOpen(null);
  return (
    <>
      <div className="grid grid-cols-4 gap-5">
        <StatCard label="Jenis barang" value={String(items.length)} hint={`${sum((i) => i.good + i.damaged)} unit`} />
        <StatCard label="Sedang dipinjam" value={`${sum(onLoan)} unit`} hint={`${loans.length} peminjaman`} />
        <StatCard label="Stok menipis" value={String(low)} hint={low ? "Di bawah jumlah minimal" : "Semua cukup"} hintTone={low ? "danger" : "success"} />
        <StatCard label="Rusak" value={`${sum((i) => i.damaged)} unit`} hint="Perlu diperbaiki atau diganti" />
      </div>
      <div className="grid grid-cols-[1fr_220px_220px] gap-3">
        <Input label="Cari barang" type="search" value={q} placeholder="Nama barang" onChange={(e) => setQ(e.target.value)} />
        <Select label="Kategori" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">Semua kategori</option>{ITEM_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select>
        <Select label="Kondisi" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Semua kondisi</option><option value="low">Stok menipis</option><option value="damaged">Ada yang rusak</option></Select>
      </div>
      <Table caption="Daftar inventaris" rows={rows} rowKey={(i) => i.id} empty={<EmptyState icon={Package} title="Tidak ada barang yang cocok" />} columns={[
        { key: "n", header: "Barang", width: "30%", cell: (i) => <span><span className="t-medium block">{i.name}</span><span className="t-caption text-ink-2">{i.category}</span></span> },
        { key: "l", header: "Disimpan di", cell: (i) => v.location(i.locationId)?.name ?? "Tempat lain" },
        { key: "a", header: "Tersedia", align: "right", cell: (i) => available(i) },
        { key: "p", header: "Dipinjam", align: "right", cell: (i) => onLoan(i) },
        { key: "r", header: "Rusak", align: "right", cell: (i) => i.damaged },
        { key: "s", header: "Status", cell: (i) => isLow(i) ? <Badge tone="warning">Menipis · minimal {i.min}</Badge> : <Badge tone="success">Cukup</Badge> },
        { key: "x", header: <span className="sr-only">Aksi</span>, width: 72, cell: (i) => <MoreMenu label={`Aksi untuk ${i.name}`} items={[
          { label: "Pinjamkan", disabled: available(i) === 0, onSelect: () => setOpen({ kind: "lend", item: i }) },
          { label: "Ubah stok", onSelect: () => setOpen({ kind: "stock", item: i }) },
          { label: "Ubah data", onSelect: () => setOpen({ kind: "edit", item: i }) },
          { label: i.loans.length ? "Hapus (masih dipinjam)" : "Hapus", danger: true, disabled: i.loans.length > 0, onSelect: () => void run(() => { removeItem(i); toast("Barang dihapus", { tone: "info" }); }) },
        ]} /> },
      ]} />
      <Card className="flex flex-col">
        <h2 className="t-h3 pb-2">Sedang dipinjam</h2>
        {loans.length === 0 && <p className="t-small text-ink-2">Tidak ada barang yang sedang dipinjam.</p>}
        <ul>{loans.map(({ item, loan }) => {
          const who = v.staffer(loan.staffId);
          return (
            <li key={loan.id} className="flex items-center gap-3 border-t border-line py-3">
              <Avatar initials={who?.initials ?? "–"} />
              <span className="min-w-0 flex-1"><span className="t-medium block">{item.name} · {loan.qty} unit</span><span className="t-caption text-ink-2">{who?.name} · sejak {tanggalBulan(loan.date)}</span></span>
              <Button variant="secondary" aria-label={`Terima pengembalian ${item.name} dari ${who?.name}`} onClick={() => setOpen({ kind: "return", item, loan })}>Terima kembali</Button>
            </li>
          );
        })}</ul>
      </Card>
      {open?.kind === "edit" && <ItemDialog v={v} item={open.item} onClose={close} />}
      {open?.kind === "stock" && <StockDialog item={open.item} onClose={close} />}
      {open?.kind === "lend" && <LendDialog v={v} item={open.item} onClose={close} />}
      {open?.kind === "return" && <ReturnDialog v={v} item={open.item} loan={open.loan} onClose={close} />}
    </>
  );
}
