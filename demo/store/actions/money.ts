import { APP_NAME } from "@/lib/constants";
import { bulanPendek, rupiah, sapaan, tanggal } from "@/lib/format";
import { actor, useDemo } from "../index";
import type { FeePackage, Invoice, Transaction } from "../types";
import { buildView } from "../view";

const view = () => buildView(useDemo.getState());

export const invoiceLabel = (i: Invoice) => (i.packageId === "fee_reg_once" ? "Pendaftaran" : `Iuran ${bulanPendek(i.period)}`);

function settle(invoiceId: string, method: string, paidAt: string) {
  const s = useDemo.getState();
  const inv = s.invoices.find((i) => i.id === invoiceId);
  if (!inv || inv.status === "paid") return undefined;
  const id = s.nextId("k");
  useDemo.setState((st) => ({
    invoices: st.invoices.map((i) => (i.id === invoiceId ? { ...i, status: "paid", method, paidAt } : i)),
    paymentHistory: [{ id, playerId: inv.playerId, label: invoiceLabel(inv), date: paidAt, method, amount: inv.amount }, ...st.paymentHistory],
  }));
  const v = view();
  const player = v.player(inv.playerId);
  const g = player && v.guardian(player);
  if (player && g) {
    v.pushWa({
      to: g.phone,
      toName: g.name,
      kind: "receipt",
      text: `Terima kasih, ${sapaan(g.name)}. Pembayaran ${invoiceLabel(inv)} ${player.name} sebesar ${rupiah(inv.amount)} sudah kami terima pada ${tanggal(paidAt)} (${method}).\n\nKuitansi: app.sportgather.example/k/${id}`,
    });
  }
  return { inv, player, receiptId: id };
}

const patch = (invoiceId: string, change: Partial<Invoice>) =>
  useDemo.setState((s) => ({ invoices: s.invoices.map((i) => (i.id === invoiceId ? { ...i, ...change } : i)) }));

/** Orang tua sudah transfer ke rekening klub. Tagihan baru lunas setelah admin mengecek. */
export function submitProof(invoiceId: string, sender: string, file: string) {
  const v = view();
  const inv = v.invoices.find((i) => i.id === invoiceId);
  if (!inv || inv.status === "paid") return;
  patch(invoiceId, { proof: { at: v.today, sender, file }, proofRejected: undefined });
  v.notify("admin", `${v.player(inv.playerId)?.name} mengirim bukti transfer ${invoiceLabel(inv)} ${rupiah(inv.amount)}`, "/admin/iuran/?status=proof");
}

export function confirmTransfer(invoiceId: string) {
  const inv = useDemo.getState().invoices.find((i) => i.id === invoiceId);
  const done = inv?.proof && settle(invoiceId, "Transfer bank", inv.proof.at);
  if (!done) return;
  const v = view();
  const text = `${invoiceLabel(done.inv)} ${done.player?.name} ${rupiah(done.inv.amount)}`;
  v.addAudit({ actor: actor().name, action: "Konfirmasi transfer", target: text });
  if (v.role !== "owner") v.notify("owner", `Uang masuk: ${text}`, "/owner/penyaluran");
  if (v.kids.some((k) => k.id === done.inv.playerId)) v.notify("parent", `Pembayaran diterima: ${text}`, `/ortu/kuitansi/${done.receiptId}`);
}

export function rejectProof(invoiceId: string, reason: string) {
  const v = view();
  const inv = v.invoices.find((i) => i.id === invoiceId);
  if (!inv?.proof) return;
  patch(invoiceId, { proof: undefined, proofRejected: reason });
  const player = v.player(inv.playerId);
  const g = player && v.guardian(player);
  v.addAudit({ actor: actor().name, action: "Tolak bukti transfer", target: `${player?.name} · ${reason}` });
  if (g) v.pushWa({ to: g.phone, toName: g.name, kind: "info", text: `Halo ${sapaan(g.name)}, bukti transfer ${invoiceLabel(inv)} ${player.name} belum bisa kami terima: ${reason}. Kirim ulang di app.sportgather.example/bayar/${inv.id}` });
  if (v.kids.some((k) => k.id === inv.playerId)) v.notify("parent", `Bukti transfer ${player?.name} ditolak: ${reason}`, `/ortu/bayar/${inv.id}`);
}

export function recordCash(invoiceId: string, paidAt: string, receivedBy: string) {
  const done = settle(invoiceId, "Tunai", paidAt);
  if (done) useDemo.getState().addAudit({ actor: receivedBy, action: "Catat bayar tunai", target: `${done.player?.name} · ${rupiah(done.inv.amount)}` });
}

/** Mengembalikan jumlah pengingat terkirim. Yang sudah diingatkan hari ini dilewati. */
export function sendReminder(invoiceIds: string[]) {
  const v = view();
  const due = v.invoices.filter((i) => invoiceIds.includes(i.id) && i.status !== "paid" && !i.proof && i.remindedAt !== v.today);
  for (const inv of due) {
    const p = v.player(inv.playerId);
    const g = p && v.guardian(p);
    if (!p || !g) continue;
    v.pushWa({
      to: g.phone,
      toName: g.name,
      kind: "reminder",
      text: `Halo ${sapaan(g.name)}, ${invoiceLabel(inv)} ${p.name} sebesar ${rupiah(inv.amount)} ${inv.status === "overdue" ? "sudah lewat" : "akan"} jatuh tempo ${tanggal(inv.due)}. Bayar lewat ${APP_NAME}: app.sportgather.example/bayar/${inv.id}`,
    });
  }
  for (const i of due) if (v.kids.some((k) => k.id === i.playerId)) v.notify("parent", `Pengingat: ${invoiceLabel(i)} ${v.player(i.playerId)?.name} ${rupiah(i.amount)} belum dibayar`, `/ortu/bayar/${i.id}`);
  const ids = new Set(due.map((i) => i.id));
  useDemo.setState((s) => ({ invoices: s.invoices.map((i) => (ids.has(i.id) ? { ...i, remindedAt: v.today } : i)) }));
  return due.length;
}

export function updateInvoice(invoiceId: string, change: { amount?: number; cancel?: boolean }, reason: string) {
  const v = view();
  const inv = v.invoices.find((i) => i.id === invoiceId);
  if (!inv) return;
  useDemo.setState((s) => ({
    invoices: change.cancel
      ? s.invoices.filter((i) => i.id !== invoiceId)
      : s.invoices.map((i) => (i.id === invoiceId ? { ...i, amount: change.amount ?? i.amount, note: reason } : i)),
  }));
  v.addAudit({ actor: actor().name, action: change.cancel ? "Batalkan tagihan" : "Ubah tagihan", target: `${v.player(inv.playerId)?.name} · ${reason}` });
}

/** Nominal baru berlaku untuk tagihan berikutnya; tagihan yang sudah terbit tidak berubah. */
export function savePackage(pkg: Omit<FeePackage, "id"> & { id?: string }) {
  useDemo.setState((s) => ({
    feePackages: pkg.id
      ? s.feePackages.map((f) => (f.id === pkg.id ? { ...f, ...pkg, id: f.id } : f))
      : [...s.feePackages, { ...pkg, id: `fee_${crypto.randomUUID().slice(0, 8)}` }],
  }));
}
export const removePackage = (id: string) => useDemo.setState((s) => ({ feePackages: s.feePackages.filter((f) => f.id !== id) }));

export const toggleDiscount = (id: string) =>
  useDemo.setState((s) => ({ discounts: s.discounts.map((d) => (d.id === id ? { ...d, active: !d.active } : d)) }));

const LEDGER = "/owner/penyaluran/?tab=transaksi";

/** Tambah atau ubah catatan kas. Pencatat pertama tetap tercatat walau diubah orang lain. */
export function saveTransaction(t: Omit<Transaction, "id" | "by"> & { id?: string }) {
  const s = useDemo.getState();
  const who = actor();
  const by = t.id ? s.transactions.find((x) => x.id === t.id)?.by : who.id;
  const row: Transaction = { ...t, id: t.id ?? crypto.randomUUID(), by };
  useDemo.setState({ transactions: t.id ? s.transactions.map((x) => (x.id === t.id ? row : x)) : [row, ...s.transactions] });
  const action = `${t.id ? "Ubah" : "Catat"} ${t.type === "in" ? "pemasukan" : "pengeluaran"}`;
  const target = `${t.desc} · ${rupiah(t.amount)}`;
  s.addAudit({ actor: who.name, action, target });
  if (s.role === "admin") s.notify("owner", `${who.name}: ${action.toLowerCase()} ${target}`, `${LEDGER}&bulan=${t.date.slice(0, 7)}`);
}
export function removeTransaction(t: Transaction) {
  const s = useDemo.getState();
  const who = actor();
  const target = `${t.desc} · ${rupiah(t.amount)}`;
  useDemo.setState({ transactions: s.transactions.filter((x) => x.id !== t.id) });
  s.addAudit({ actor: who.name, action: "Hapus catatan kas", target });
  if (s.role === "admin") s.notify("owner", `${who.name}: hapus catatan kas ${target}`, LEDGER);
}
export const restoreTransaction = (t: Transaction) => useDemo.setState((s) => ({ transactions: [t, ...s.transactions] }));

export function setOpeningBalance(amount: number) {
  const s = useDemo.getState();
  useDemo.setState({ openingBalance: { ...s.openingBalance, amount } });
  s.addAudit({ actor: "Rizky Ramadhan", action: "Ubah saldo awal", target: rupiah(amount) });
}
