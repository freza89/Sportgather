"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Note } from "@/components/ui/display";
import { Dropzone } from "@/components/ui/extra";
import { Input, Select } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { docFileError } from "@/lib/docs";
import { CATEGORIES, METHODS } from "@/lib/finance";
import { tanggalSaja } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { wajib } from "@/lib/validasi";
import { saveTransaction } from "@/store/actions/money";
import { toast } from "@/store/toast";
import type { Transaction } from "@/store/types";

const digits = new Intl.NumberFormat("id-ID");
const withCurrent = (list: string[], current?: string) => (current && !list.includes(current) ? [current, ...list] : list);

export function TransactionDialog({ type, today, since, row, onClose }: { type: "in" | "out"; today: string; since: string; row?: Transaction; onClose: (savedDate?: string) => void }) {
  const [f, setF] = useState({ date: row?.date ?? today, category: row?.category ?? "", desc: row?.desc ?? "", amount: row?.amount ?? 0, method: row?.method ?? METHODS[0], proof: row?.proof ?? "" });
  const [fileError, setFileError] = useState<string>();
  const [touched, setTouched] = useState(false);
  const { loading, run } = useServerAction();
  const word = type === "in" ? "pemasukan" : "pengeluaran";
  const err = {
    amount: f.amount > 0 ? undefined : "Nominal wajib diisi",
    category: f.category ? undefined : "Pilih kategori",
    desc: wajib(f.desc, "Keterangan"),
    date: !f.date ? "Tanggal wajib diisi" : f.date > today ? "Tanggal belum terjadi" : f.date < since ? `Buku kas dimulai ${tanggalSaja(since)}` : undefined,
    proof: wajib(f.proof, "Bukti"),
  };
  const show = (k: keyof typeof err) => (touched ? err[k] : undefined);
  const pick = (file: File) => {
    const e = docFileError(file);
    setFileError(e);
    if (!e) setF({ ...f, proof: file.name });
  };
  const submit = () => {
    setTouched(true);
    if (Object.values(err).some(Boolean)) return;
    void run(() => {
      saveTransaction({ ...f, id: row?.id, type, desc: f.desc.trim() });
      toast(row ? "Catatan diperbarui" : `${type === "in" ? "Pemasukan" : "Pengeluaran"} dicatat`);
      onClose(f.date);
    });
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={`${row ? "Ubah" : "Catat"} ${word}`} footer={<><Button variant="secondary" onClick={() => onClose()}>Batal</Button><Button loading={loading} onClick={submit}>Simpan</Button></>}>
      <div className="flex flex-col gap-4">
        <Input label="Nominal (Rp)" inputMode="numeric" value={f.amount ? digits.format(f.amount) : ""} error={show("amount")} onChange={(e) => setF({ ...f, amount: Number(e.target.value.replace(/\D/g, "").slice(0, 12)) })} />
        <Select label="Kategori" value={f.category} error={show("category")} onChange={(e) => setF({ ...f, category: e.target.value })}>
          <option value="" disabled>Pilih kategori</option>
          {withCurrent(CATEGORIES[type], row?.category).map((c) => <option key={c}>{c}</option>)}
        </Select>
        <Input label="Keterangan" maxLength={80} value={f.desc} error={show("desc")} placeholder={type === "in" ? "Contoh: Sponsor jersey" : "Contoh: Sewa GOR tambahan"} onChange={(e) => setF({ ...f, desc: e.target.value })} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Tanggal" type="date" min={since} max={today} value={f.date} error={show("date")} onChange={(e) => setF({ ...f, date: e.target.value })} />
          <Select label="Metode" value={f.method} onChange={(e) => setF({ ...f, method: e.target.value })}>{withCurrent(METHODS, row?.method).map((m) => <option key={m}>{m}</option>)}</Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <p className="t-caption-bold text-ink-2">Bukti {word}</p>
          <Dropzone title={type === "in" ? "Unggah bukti terima uang" : "Unggah nota atau bukti transfer"} hint="JPG, PNG, atau PDF, maks. 5 MB" accept="image/*,.pdf" fileName={f.proof || undefined} error={fileError ?? show("proof")} onFile={pick} />
          <Button variant="ghost" className="self-start" onClick={() => { setFileError(undefined); setF({ ...f, proof: type === "in" ? "contoh-bukti-terima.jpg" : "contoh-nota.jpg" }); }}>Pakai bukti contoh</Button>
          <p className="t-caption text-ink-2">Demo: hanya nama file yang dicatat. Berkas tidak diunggah ke mana pun.</p>
        </div>
        {type === "in" && !row && <Note>Iuran pemain masuk otomatis saat tagihan lunas, jadi tidak perlu dicatat di sini.</Note>}
      </div>
    </Dialog>
  );
}
