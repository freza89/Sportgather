"use client";
import { Check, Clock } from "lucide-react";
import { useState } from "react";
import { BankAccountCard } from "./bank-account-card";
import { MobilePage } from "@/components/shell/mobile-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, EmptyState, Note } from "@/components/ui/display";
import { Dropzone, KV } from "@/components/ui/extra";
import { Input } from "@/components/ui/form";
import { periode, rupiah, sapaan, tanggal } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { submitProof } from "@/store/actions/money";
import { toast } from "@/store/toast";
import { useView } from "@/store/view";

const MAX_MB = 5;

/** Orang tua transfer langsung ke rekening klub, lalu mengirim bukti untuk dicek admin. */
export function PayScreen({ invoiceId }: { invoiceId: string }) {
  const v = useView();
  const [sender, setSender] = useState(v.demoUsers.parent.name.replace(/^(Bu|Pak) /, ""));
  const [file, setFile] = useState("");
  const [fileError, setFileError] = useState<string>();
  const { loading, run } = useServerAction();
  const inv = v.invoices.find((i) => i.id === invoiceId);
  const player = inv && v.player(inv.playerId);
  const bank = v.club.bankAccount;

  if (!inv || !player || !v.kids.some((k) => k.id === player.id)) {
    return <MobilePage title="Bayar iuran" back="/ortu/pembayaran"><Card><EmptyState title="Tagihan tidak ditemukan"><ButtonLink href="/ortu/pembayaran">Lihat pembayaran</ButtonLink></EmptyState></Card></MobilePage>;
  }
  const name = v.pkg(inv.packageId)?.name;
  if (inv.status === "paid") {
    const receipt = v.paymentHistory.find((h) => h.playerId === inv.playerId && h.date === inv.paidAt)?.id;
    return (
      <MobilePage title="Pembayaran diterima" sub={player.name} back="/ortu/pembayaran">
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-brand text-ink-inv"><Check size={40} strokeWidth={2.5} aria-hidden /></span>
          <div><p className="t-stat">{rupiah(inv.amount)}</p><p className="t-small text-ink-2">{name} · {inv.method}</p></div>
          <p className="t-body max-w-72 text-ink-2">Kuitansi sudah dikirim ke WhatsApp {sapaan(v.demoUsers.parent.name)}.</p>
          <div className="flex w-full flex-col gap-2">{receipt && <ButtonLink block href={`/ortu/kuitansi/${receipt}`}>Lihat kuitansi</ButtonLink>}<ButtonLink block variant="secondary" href="/ortu">Ke beranda</ButtonLink></div>
        </div>
      </MobilePage>
    );
  }
  if (inv.proof) {
    return (
      <MobilePage title="Bukti terkirim" sub={player.name} back="/ortu/pembayaran">
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-warning-bg text-warning"><Clock size={40} strokeWidth={2} aria-hidden /></span>
          <div><p className="t-stat">{rupiah(inv.amount)}</p><p className="t-small text-ink-2">Dikirim {tanggal(inv.proof.at)} · a.n. {inv.proof.sender}</p></div>
          <p className="t-body max-w-72 text-ink-2">Admin klub sedang mengecek transfer Anda. Kuitansi dikirim ke WhatsApp setelah uangnya diterima.</p>
          <ButtonLink block variant="secondary" href="/ortu">Ke beranda</ButtonLink>
        </div>
      </MobilePage>
    );
  }
  const hasBank = bank.status !== "none";
  const pick = (f: File) => {
    const ok = f.type.startsWith("image/") || f.type === "application/pdf";
    const error = !ok ? "Pakai foto atau PDF" : f.size > MAX_MB * 1024 * 1024 ? `Ukuran file maksimal ${MAX_MB} MB` : undefined;
    setFileError(error);
    setFile(error ? "" : f.name);
  };
  return (
    <MobilePage title="Bayar iuran" sub={player.name} back="/ortu/pembayaran" footer={hasBank && <Button block loading={loading} disabled={!file || !sender.trim()} onClick={() => run(() => { submitProof(inv.id, sender.trim(), file); toast("Bukti transfer terkirim"); })}>Kirim bukti transfer</Button>}>
      {inv.proofRejected && <Note tone="danger">Bukti sebelumnya ditolak admin: {inv.proofRejected}. Kirim ulang bukti yang benar.</Note>}
      <Card className="flex shrink-0 flex-col gap-2.5 p-4">
        <h2 className="t-h3">{name} · {periode(inv.period)}</h2>
        <KV label="Total"><span className="t-h2">{rupiah(inv.amount)}</span></KV>
      </Card>
      {hasBank ? (
        <>
          <h2 className="t-h3">1. Transfer ke rekening klub</h2>
          <BankAccountCard bank={bank} amount={inv.amount} />
          <Note tone="warning">Demo: ini rekening contoh. Jangan transfer uang sungguhan.</Note>
          <h2 className="t-h3">2. Kirim bukti transfer</h2>
          <Input label="Nama pemilik rekening pengirim" value={sender} onChange={(e) => setSender(e.target.value)} />
          <Dropzone title="Unggah bukti transfer" hint={`Foto atau PDF, maks. ${MAX_MB} MB`} accept="image/*,.pdf" fileName={file} onFile={pick} error={fileError} />
          <Button variant="ghost" className="shrink-0" onClick={() => { setFile("contoh-bukti-transfer.jpg"); setFileError(undefined); }}>Pakai bukti contoh</Button>
        </>
      ) : (
        <Note tone="warning">Klub belum mengisi rekening. Bayar tunai ke admin klub, lalu kuitansinya dikirim ke WhatsApp Anda.</Note>
      )}
      {hasBank && <p className="t-caption text-ink-2">Bayar tunai? Serahkan ke admin klub, tidak perlu mengirim bukti.</p>}
    </MobilePage>
  );
}
