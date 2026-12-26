"use client";
import { Check, CreditCard, Users } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button } from "@/components/ui/button";
import { Badge, Card, Note, ProgressBar } from "@/components/ui/display";
import { KV } from "@/components/ui/extra";
import { Input, Select, Textarea } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { cn } from "@/lib/cn";
import { PLANS } from "@/lib/constants";
import { rupiah, tanggalSaja } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { wajib, waError } from "@/lib/validasi";
import { useDemo } from "@/store";
import { changePlan } from "@/store/actions/club";
import { toast } from "@/store/toast";
import { useView } from "@/store/view";

const METHODS = ["Virtual Account BCA", "Virtual Account Mandiri", "QRIS", "GoPay"];

function PlanDialog({ name, onClose }: { name: string; onClose: () => void }) {
  const v = useView();
  const { loading, run } = useServerAction();
  const plan = PLANS.find((p) => p.name === name);
  if (!plan || plan.price === null) return null;
  const [y, m, d] = v.today.split("-").map(Number);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const left = days - d + 1;
  const diff = plan.price - v.club.plan.price;
  const now = Math.max(0, Math.round((diff * left) / days));
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={`Ganti ke paket ${name}`} desc="Harga contoh, belum final." footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} onClick={() => run(() => { changePlan(name); toast(`Paket ${name} aktif`); onClose(); })}>{now ? `Bayar ${rupiah(now)}` : "Ganti paket"}</Button></>}>
      <div className="flex flex-col gap-3">
        <KV label="Paket sekarang">{v.club.plan.name} · {rupiah(v.club.plan.price)}</KV>
        <KV label="Paket baru">{name} · {rupiah(plan.price)}</KV>
        <KV label="Prorata">{left} dari {days} hari</KV>
        <div className="border-t border-line pt-3"><KV label="Dibayar sekarang"><span className="t-h2">{rupiah(now)}</span></KV></div>
        <p className="t-caption text-ink-2">{diff < 0 ? "Harga baru berlaku mulai tagihan berikutnya." : `Dibayar lewat ${v.paymentMethod} (simulasi).`}</p>
      </div>
    </Dialog>
  );
}

function ContactDialog({ onClose }: { onClose: () => void }) {
  const [f, setF] = useState({ name: "Rizky Ramadhan", phone: "0812-3456-7890", need: "" });
  const { loading, run } = useServerAction();
  const err = { name: wajib(f.name, "Nama"), phone: waError(f.phone) };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Hubungi kami soal Elite" footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} disabled={Object.values(err).some(Boolean)} onClick={() => run(() => { toast("Terima kasih. Tim kami menghubungi Anda (simulasi)"); onClose(); })}>Kirim</Button></>}>
      <div className="flex flex-col gap-4"><Input label="Nama" value={f.name} error={err.name} onChange={(e) => setF({ ...f, name: e.target.value })} /><Input label="Nomor WhatsApp" value={f.phone} error={err.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /><Textarea label="Kebutuhan (opsional)" value={f.need} onChange={(e) => setF({ ...f, need: e.target.value })} placeholder="Contoh: 3 cabang, 400 atlet" /></div>
    </Dialog>
  );
}

function MethodDialog({ onClose }: { onClose: () => void }) {
  const [m, setM] = useState(useDemo((s) => s.paymentMethod));
  const { loading, run } = useServerAction();
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Ubah metode pembayaran" footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} onClick={() => run(() => { useDemo.setState({ paymentMethod: m }); toast("Metode pembayaran diubah"); onClose(); })}>Simpan</Button></>}>
      <Select label="Metode" value={m} onChange={(e) => setM(e.target.value)}>{METHODS.map((x) => <option key={x}>{x}</option>)}</Select>
    </Dialog>
  );
}

export default function LanggananPage() {
  const v = useView();
  const { plan } = v.club;
  const [dialog, setDialog] = useState<"method" | "contact" | { plan: string } | null>(null);
  const coaches = v.staff.filter((u) => u.role === "coach" && u.status !== "inactive").length;
  const near = v.active.length >= plan.maxAthletes * 0.9;
  return (
    <>
      <PageHeader title="Langganan SportGather" sub="Paket, pemakaian, dan tagihan langganan klub" />
      <div className="grid grid-cols-3 gap-5">
        <Card tone="navy" className="flex flex-col gap-2.5 p-6"><p className="t-caption-bold flex items-center gap-2 text-navy-muted">Paket aktif <Badge tone="green">{plan.name}</Badge></p><p className="t-stat">{rupiah(plan.price)} / bulan</p><p className="t-small text-navy-muted">Hingga {plan.maxAthletes} atlet · {plan.maxCoaches} pelatih · perpanjang {tanggalSaja(plan.renewsAt)}</p></Card>
        <Card className="flex flex-col gap-2.5">
          <p className="t-caption-bold text-ink-2">Pemakaian</p>
          <p className="t-medium flex justify-between"><span>Atlet aktif</span><span>{v.active.length} / {plan.maxAthletes}</span></p><ProgressBar label="Atlet aktif" value={v.active.length} max={plan.maxAthletes} />
          <p className="t-medium flex justify-between"><span>Pelatih</span><span>{coaches} / {plan.maxCoaches}</span></p><ProgressBar label="Pelatih" value={coaches} max={plan.maxCoaches} />
          {near && <Note tone="warning" icon={Users}>{v.active.length >= plan.maxAthletes ? `Batas paket ${plan.name} tercapai. Pemain baru belum bisa ditambahkan.` : `Atlet hampir mencapai batas paket ${plan.name}.`}</Note>}
        </Card>
        <Card className="flex flex-col items-start gap-3"><p className="t-caption-bold text-ink-2">Metode pembayaran</p><div className="flex items-center gap-3.5"><CreditCard size={22} strokeWidth={1.75} aria-hidden /><span><span className="t-medium block">{v.paymentMethod}</span><span className="t-caption text-ink-2">Tagihan otomatis tiap tanggal 1</span></span></div><Button variant="secondary" onClick={() => setDialog("method")}>Ubah metode</Button></Card>
      </div>
      <h2 className="t-h2">Pilih paket</h2>
      <div className="grid grid-cols-3 gap-5">
        {PLANS.map((p) => {
          const mine = p.name === plan.name;
          const over = v.active.length > p.maxAthletes || coaches > p.maxCoaches;
          return (
            <Card key={p.name} className={cn("flex flex-col gap-3 p-6", mine && "border-transparent outline-2 -outline-offset-2 outline-brand")}>
              <div className="flex items-center justify-between"><h3 className="t-h2">{p.name}</h3>{mine && <Badge tone="green">Paket Anda</Badge>}</div>
              <p className="t-stat">{p.price === null ? "Custom" : rupiah(p.price)}{p.price !== null && <span className="t-small ml-2 text-ink-2">/ bulan</span>}</p>
              <ul className="flex flex-1 flex-col gap-2.5">{p.features.map((x) => <li key={x} className="t-small flex items-center gap-2.5"><Check size={16} strokeWidth={1.75} className="text-brand-dark" aria-hidden />{x}</li>)}</ul>
              {mine ? <Button block variant="secondary" disabled>Paket aktif</Button>
                : p.price === null ? <Button block onClick={() => setDialog("contact")}>Hubungi kami</Button>
                : <Button block variant={p.price < plan.price ? "ghost" : "primary"} disabled={over} onClick={() => setDialog({ plan: p.name })}>{p.price < plan.price ? "Turun" : "Naik"} ke {p.name}</Button>}
              {over && !mine && <p className="t-caption text-center text-ink-2">Tidak tersedia: {v.active.length} atlet dan {coaches} pelatih melebihi batas paket.</p>}
            </Card>
          );
        })}
      </div>
      <p className="t-caption text-ink-2">Harga paket contoh, belum final.</p>
      {dialog === "method" && <MethodDialog onClose={() => setDialog(null)} />}
      {dialog === "contact" && <ContactDialog onClose={() => setDialog(null)} />}
      {dialog && typeof dialog === "object" && <PlanDialog name={dialog.plan} onClose={() => setDialog(null)} />}
    </>
  );
}
