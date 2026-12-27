import { APP_NAME, MIDTRANS_FEE_RATE, PLATFORM_FEE, WITHDRAW_FEE } from "@/lib/constants";
import { bulanPendek, rupiah, samarkanRekening, sapaan, tambahHari, tanggal } from "@/lib/format";
import { useDemo } from "../index";
import type { FeePackage, Invoice, Payout, Transaction } from "../types";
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

/** Pembayaran online: tagihan lunas, kuitansi terbit, dan penyaluran terjadwal bertambah. */
export function payInvoice(invoiceId: string, method: string) {
  const done = settle(invoiceId, method, useDemo.getState()._meta.today);
  if (!done) return undefined;
  const { inv, player, receiptId } = done;
  const target = view().waitingPayout;
  if (target) {
    useDemo.setState((s) => ({
      payouts: s.payouts.map((p) => {
        if (p.id !== target.id) return p;
        const next = {
          ...p,
          tx: p.tx + 1,
          gross: p.gross + inv.amount,
          midtransFee: p.midtransFee + Math.round(inv.amount * MIDTRANS_FEE_RATE),
          platformFee: p.platformFee + PLATFORM_FEE,
        };
        return { ...next, net: next.gross - next.midtransFee - next.platformFee };
      }),
      payoutTx: [{ payoutId: target.id, playerId: inv.playerId, method, gross: inv.amount }, ...s.payoutTx],
    }));
  }
  const s = useDemo.getState();
  s.notify("admin", `${player?.name} membayar ${invoiceLabel(inv)} ${rupiah(inv.amount)} lewat ${method}`, "/admin/iuran");
  s.notify("owner", `Dana menunggu bertambah ${rupiah(inv.amount)} dari ${player?.name}`, "/owner/penyaluran/?tab=penyaluran");
  return receiptId;
}

/** Tunai tidak masuk penyaluran. */
export function recordCash(invoiceId: string, paidAt: string, receivedBy: string) {
  const done = settle(invoiceId, "Tunai", paidAt);
  if (done) useDemo.getState().addAudit({ actor: receivedBy, action: "Catat bayar tunai", target: `${done.player?.name} · ${rupiah(done.inv.amount)}` });
}

/** Mengembalikan jumlah pengingat terkirim. Yang sudah diingatkan hari ini dilewati. */
export function sendReminder(invoiceIds: string[]) {
  const v = view();
  const due = v.invoices.filter((i) => invoiceIds.includes(i.id) && i.status !== "paid" && i.remindedAt !== v.today);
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
  v.addAudit({ actor: "Dewi Lestari", action: change.cancel ? "Batalkan tagihan" : "Ubah tagihan", target: `${v.player(inv.playerId)?.name} · ${reason}` });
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

/** Tambah atau ubah catatan kas. */
export function saveTransaction(t: Omit<Transaction, "id"> & { id?: string }) {
  const s = useDemo.getState();
  const row: Transaction = { ...t, id: t.id ?? crypto.randomUUID() };
  useDemo.setState({ transactions: t.id ? s.transactions.map((x) => (x.id === t.id ? row : x)) : [row, ...s.transactions] });
  s.addAudit({ actor: "Rizky Ramadhan", action: `${t.id ? "Ubah" : "Catat"} ${t.type === "in" ? "pemasukan" : "pengeluaran"}`, target: `${t.desc} · ${rupiah(t.amount)}` });
}
export function removeTransaction(t: Transaction) {
  const s = useDemo.getState();
  useDemo.setState({ transactions: s.transactions.filter((x) => x.id !== t.id) });
  s.addAudit({ actor: "Rizky Ramadhan", action: "Hapus catatan kas", target: `${t.desc} · ${rupiah(t.amount)}` });
}
export const restoreTransaction = (t: Transaction) => useDemo.setState((s) => ({ transactions: [t, ...s.transactions] }));

export function setOpeningBalance(amount: number) {
  const s = useDemo.getState();
  useDemo.setState({ openingBalance: { ...s.openingBalance, amount } });
  s.addAudit({ actor: "Rizky Ramadhan", action: "Ubah saldo awal", target: rupiah(amount) });
}

/** Menandai dana terjadwal sudah masuk rekening dan membuka jadwal baru untuk pembayaran berikutnya. */
function settlePayout(change: Partial<Payout>, nextDate: (scheduled: string) => string) {
  const v = view();
  const p = v.waitingPayout;
  if (!p || p.status !== "scheduled" || !p.tx) return;
  const paid: Payout = { ...p, ...change, status: "paid" };
  const next: Payout = { id: crypto.randomUUID(), date: nextDate(p.date), tx: 0, gross: 0, midtransFee: 0, platformFee: 0, net: 0, status: "scheduled", scheme: "split" };
  useDemo.setState({ payouts: [next, ...v.payouts.map((x) => (x.id === p.id ? paid : x))] });
  v.notify("owner", `Dana ${rupiah(paid.net)} masuk ke ${v.club.bankAccount.bank} ${samarkanRekening(v.club.bankAccount.last4)}`, "/owner/penyaluran");
  return paid;
}

/** Meniru hari penyaluran otomatis. */
export const releasePayout = () => settlePayout({}, (d) => tambahHari(d, 7));

/** Owner mencairkan sebelum jadwal lewat Iris. Jadwal otomatis minggu ini tetap berlaku untuk pembayaran baru. */
export function withdrawNow() {
  const v = view();
  const net = v.waitingPayout?.net ?? 0;
  if (v.club.bankAccount.status !== "verified" || net <= WITHDRAW_FEE) return;
  const paid = settlePayout({ date: v.today, scheme: "iris", withdrawFee: WITHDRAW_FEE, net: net - WITHDRAW_FEE }, (d) => d);
  if (paid) v.addAudit({ actor: "Rizky Ramadhan", action: "Cairkan dana sebelum jadwal", target: `${rupiah(paid.net)} · ${v.club.bankAccount.bank} ${samarkanRekening(v.club.bankAccount.last4)}` });
}
