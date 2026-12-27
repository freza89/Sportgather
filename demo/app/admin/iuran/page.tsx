"use client";
import { Wallet } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { DuesTabs } from "@/components/features/dues-tabs";
import { ProofDialog } from "@/components/features/proof-dialog";
import { ReasonDialog } from "@/components/features/reason-dialog";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button } from "@/components/ui/button";
import { Avatar, Badge, EmptyState, StatCard } from "@/components/ui/display";
import { MoreMenu } from "@/components/ui/extra";
import { Input, Select } from "@/components/ui/form";
import { Chip } from "@/components/ui/nav";
import { Dialog } from "@/components/ui/overlay";
import { Table } from "@/components/ui/table";
import { invoiceBadge } from "@/lib/badges";
import { periode, persen, rupiah, rupiahRingkas, tanggalBulan } from "@/lib/format";
import { actor } from "@/store";
import { useServerAction } from "@/lib/use-server-action";
import { recordCash, sendReminder, updateInvoice } from "@/store/actions/money";
import { toast } from "@/store/toast";
import type { Invoice } from "@/store/types";
import { useView } from "@/store/view";

const PER_PAGE = 25;
const ORDER = { overdue: 0, pending: 1, paid: 2 };

function CashDialog({ invoiceId, onClose }: { invoiceId?: string; onClose: () => void }) {
  const v = useView();
  const unpaid = v.invoices.filter((i) => i.status !== "paid");
  const [id, setId] = useState(invoiceId ?? "");
  const [date, setDate] = useState(v.today);
  const [by, setBy] = useState(() => actor().name);
  const { loading, run } = useServerAction();
  const inv = unpaid.find((i) => i.id === id);
  const dateError = date > v.today ? "Tanggal tidak boleh di masa depan" : undefined;
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Catat bayar tunai" desc="Untuk uang tunai yang diterima langsung oleh staf klub." footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} disabled={!inv || !date || !!dateError || !by.trim()} onClick={() => run(() => { recordCash(id, date, by.trim()); toast("Pembayaran tunai dicatat, kuitansi terkirim"); onClose(); })}>Catat lunas</Button></>}>
      <div className="flex flex-col gap-4">
        <Select label="Tagihan" value={id} onChange={(e) => setId(e.target.value)}>
          <option value="">Pilih pemain</option>
          {unpaid.map((i) => <option key={i.id} value={i.id}>{v.player(i.playerId)?.name} · {rupiah(i.amount)}</option>)}
        </Select>
        <Input label="Nominal" value={inv ? rupiah(inv.amount) : ""} readOnly placeholder="Mengikuti tagihan" />
        <Input label="Tanggal bayar" type="date" value={date} max={v.today} error={dateError} onChange={(e) => setDate(e.target.value)} />
        <Input label="Diterima oleh" value={by} onChange={(e) => setBy(e.target.value)} />
      </div>
    </Dialog>
  );
}

function AmountDialog({ inv, onClose }: { inv: Invoice; onClose: () => void }) {
  const [amount, setAmount] = useState(String(inv.amount));
  const [reason, setReason] = useState("");
  const { loading, run } = useServerAction();
  const bad = !/^\d+$/.test(amount) || Number(amount) < 1000 ? "Isi nominal minimal Rp1.000" : undefined;
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Ubah nominal" footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} disabled={!!bad || !reason.trim()} onClick={() => run(() => { updateInvoice(inv.id, { amount: Number(amount) }, reason.trim()); toast("Nominal tagihan diubah"); onClose(); })}>Simpan</Button></>}>
      <div className="flex flex-col gap-4">
        <Input label="Nominal (Rp)" inputMode="numeric" value={amount} error={bad} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} />
        <Input label="Alasan (wajib)" value={reason} onChange={(e) => setReason(e.target.value)} />
      </div>
    </Dialog>
  );
}

function TagihanPage() {
  const v = useView();
  const param = useSearchParams().get("status");
  const [tab, setTab] = useState<Invoice["status"] | "proof" | null>(param === "overdue" || param === "proof" || param === "pending" || param === "paid" ? param : null);
  const [page, setPage] = useState(0);
  const [cash, setCash] = useState<{ id?: string } | null>(null);
  const [check, setCheck] = useState<Invoice | null>(null);
  const [edit, setEdit] = useState<Invoice | null>(null);
  const [cancel, setCancel] = useState<Invoice | null>(null);
  const [remind, setRemind] = useState(false);
  const [target, setTarget] = useState<"overdue" | "unpaid">("overdue");
  const { loading, run } = useServerAction();

  const all = v.invoices.filter((i) => i.period === v.period && v.player(i.playerId));
  const sum = (s?: Invoice["status"]) => { const r = s ? all.filter((i) => i.status === s) : all; return { n: r.length, rp: r.reduce((a, i) => a + i.amount, 0) }; };
  const [total, paid, pending, overdue] = [sum(), sum("paid"), sum("pending"), sum("overdue")];
  // Pembayaran lewat demo naik ke atas agar perubahannya langsung terlihat.
  const fresh = new Map(v.paymentHistory.filter((h) => h.id.startsWith("k-baru")).map((h, i) => [h.playerId, i]));
  const rank = (i: Invoice) => (i.status === "paid" && fresh.has(i.playerId) ? -1 : i.status !== "paid" && i.proof ? -2 : ORDER[i.status]);
  const proofs = v.proofs.filter((i) => v.player(i.playerId));
  const rows = (tab === "proof" ? proofs : all.filter((i) => tab === null || i.status === tab)).toSorted((a, b) => rank(a) - rank(b));
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const at = Math.min(page, pages - 1);
  const shown = rows.slice(at * PER_PAGE, (at + 1) * PER_PAGE);
  const toRemind = all.filter((i) => !i.proof && (target === "overdue" ? i.status === "overdue" : i.status !== "paid"));
  const allowed = toRemind.filter((i) => i.remindedAt !== v.today);
  const pick = (t: typeof tab) => { setTab(t); setPage(0); };
  const one = (i: Invoice) => run(() => { sendReminder([i.id]); toast("Pengingat terkirim lewat WhatsApp"); });

  return (
    <>
      <PageHeader title="Iuran & tagihan" sub={`Tagihan ${periode(v.period)}`}>
        <Button variant="secondary" disabled={!pending.n && !overdue.n} onClick={() => setRemind(true)}>Kirim pengingat</Button>
        <Button disabled={!pending.n && !overdue.n} onClick={() => setCash({})}>Catat bayar tunai</Button>
      </PageHeader>
      <DuesTabs value="tagihan" />
      <div className="grid grid-cols-4 gap-5">
        <StatCard label="Total tagihan" value={rupiahRingkas(total.rp)} hint={`${total.n} tagihan`} />
        <StatCard label="Terbayar" value={rupiahRingkas(paid.rp)} hint={`${total.rp ? persen(paid.rp / total.rp) : "0%"} · ${paid.n} tagihan`} hintTone="success" />
        <StatCard label="Menunggu" value={rupiahRingkas(pending.rp)} hint={`${pending.n} tagihan`} hintTone="warning" />
        <StatCard label="Terlambat" value={rupiahRingkas(overdue.rp)} hint={`${overdue.n} tagihan`} hintTone="danger" />
      </div>
      <div className="flex gap-2">
        <Chip active={tab === null} onClick={() => pick(null)}>Semua</Chip>
        <Chip active={tab === "proof"} onClick={() => pick("proof")}>Bukti perlu dicek ({proofs.length})</Chip>
        <Chip active={tab === "overdue"} onClick={() => pick("overdue")}>Terlambat ({overdue.n})</Chip>
        <Chip active={tab === "pending"} onClick={() => pick("pending")}>Menunggu ({pending.n})</Chip>
        <Chip active={tab === "paid"} onClick={() => pick("paid")}>Lunas ({paid.n})</Chip>
      </div>
      <Table
        caption="Daftar tagihan"
        rows={shown}
        rowKey={(i) => i.id}
        empty={<EmptyState icon={Wallet} title={all.length ? "Tidak ada tagihan di kategori ini" : "Belum ada tagihan"} desc={all.length ? undefined : "Tagihan terbit otomatis setelah paket iuran dan pemain ditambahkan."} />}
        columns={[
          { key: "p", header: "Pemain", width: "30%", cell: (i) => { const p = v.player(i.playerId); return p && <span className="flex items-center gap-2.5"><Avatar initials={p.initials} photo={p.photo} /><span><Link href={`/admin/pemain/${p.id}`} className="t-medium flex min-h-6 items-center hover:underline">{p.name}</Link><span className="t-caption text-ink-2">{v.guardian(p)?.name}</span></span></span>; } },
          { key: "k", header: "Paket", cell: (i) => v.pkg(i.packageId)?.name ?? "Paket lama" },
          { key: "n", header: "Nominal", align: "right", cell: (i) => rupiah(i.amount) },
          { key: "j", header: "Jatuh tempo", cell: (i) => tanggalBulan(i.due) },
          { key: "m", header: "Metode", cell: (i) => i.method ?? "–" },
          { key: "s", header: "Status", cell: (i) => { const b = invoiceBadge(i, v.today); return <span className="flex flex-col items-start gap-1"><Badge tone={b[0]}>{b[1]}</Badge>{i.status !== "paid" && i.proof && <button type="button" aria-label={`Cek bukti ${v.player(i.playerId)?.name}`} onClick={() => setCheck(i)} className="t-caption-bold min-h-6 text-brand-dark underline underline-offset-4">Cek bukti</button>}{i.remindedAt === v.today && i.status !== "paid" && <span className="t-caption text-ink-2">Diingatkan hari ini</span>}</span>; } },
          { key: "a", header: <span className="sr-only">Aksi</span>, width: 56, cell: (i) => i.status === "paid" ? null : <MoreMenu label={`Aksi tagihan ${v.player(i.playerId)?.name}`} items={[
            ...(i.proof ? [{ label: "Cek bukti transfer", onSelect: () => setCheck(i) }] : []),
            { label: i.proof ? "Kirim pengingat (bukti sudah masuk)" : i.remindedAt === v.today ? "Sudah diingatkan hari ini" : "Kirim pengingat", disabled: !!i.proof || i.remindedAt === v.today, onSelect: () => void one(i) },
            { label: "Catat bayar tunai", onSelect: () => setCash({ id: i.id }) },
            { label: "Ubah nominal", onSelect: () => setEdit(i) },
            { label: "Batalkan tagihan", danger: true, onSelect: () => setCancel(i) },
          ]} /> },
        ]}
      />
      {rows.length > PER_PAGE && (
        <div className="flex items-center justify-between">
          <p className="t-small text-ink-2">Menampilkan {at * PER_PAGE + 1}–{at * PER_PAGE + shown.length} dari {rows.length}</p>
          <div className="flex gap-2"><Button variant="secondary" disabled={at === 0} onClick={() => setPage(at - 1)}>Sebelumnya</Button><Button variant="secondary" disabled={at >= pages - 1} onClick={() => setPage(at + 1)}>Berikutnya</Button></div>
        </div>
      )}
      <Dialog open={remind} onOpenChange={setRemind} title="Kirim pengingat" desc="Maksimal 1 pengingat manual per tagihan per hari." footer={<><Button variant="secondary" onClick={() => setRemind(false)}>Batal</Button><Button loading={loading} disabled={!allowed.length} onClick={() => run(() => { const n = sendReminder(allowed.map((i) => i.id)); toast(`${n} pengingat terkirim lewat WhatsApp`); setRemind(false); })}>Kirim ke {allowed.length} orang tua</Button></>}>
        <Select label="Penerima" value={target} onChange={(e) => setTarget(e.target.value as typeof target)}>
          <option value="overdue">Tagihan terlambat</option>
          <option value="unpaid">Semua yang belum dibayar</option>
        </Select>
        {allowed.length < toRemind.length && <p className="t-caption mt-2 text-ink-2">{toRemind.length - allowed.length} tagihan dilewati karena sudah diingatkan hari ini.</p>}
      </Dialog>
      {check && <ProofDialog v={v} inv={check} onClose={() => setCheck(null)} />}
      {cash && <CashDialog invoiceId={cash.id} onClose={() => setCash(null)} />}
      {edit && <AmountDialog inv={edit} onClose={() => setEdit(null)} />}
      <ReasonDialog open={!!cancel} onOpenChange={(o) => !o && setCancel(null)} title="Batalkan tagihan?" desc={cancel ? `${v.player(cancel.playerId)?.name} · ${rupiah(cancel.amount)}` : undefined} confirm="Batalkan tagihan" onSubmit={(r) => { if (cancel) updateInvoice(cancel.id, { cancel: true }, r); toast("Tagihan dibatalkan", { tone: "info" }); }} />
    </>
  );
}

export default function Page() {
  return <Suspense><TagihanPage /></Suspense>;
}
