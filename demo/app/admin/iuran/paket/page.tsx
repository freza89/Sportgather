"use client";
import { Wallet } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { DuesTabs } from "@/components/features/dues-tabs";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, Note } from "@/components/ui/display";
import { MoreMenu } from "@/components/ui/extra";
import { Input, Select, Textarea, Toggle } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { Table } from "@/components/ui/table";
import { inisial, rupiah } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { wajib } from "@/lib/validasi";
import { useDemo } from "@/store";
import { actorLabel } from "@/store";
import { addApproval } from "@/store/actions/club";
import { removePackage, savePackage, toggleDiscount } from "@/store/actions/money";
import { toast } from "@/store/toast";
import type { BillingSettings, FeePackage } from "@/store/types";
import { useView, type View } from "@/store/view";

const ISSUE = ["Setiap tanggal 1", "Setiap tanggal 5", "Setiap tanggal 25"];
const DUE = ["Tanggal 10", "Tanggal 15", "Tanggal 20"];
const REMIND = ["H-3, H+0, H+7", "H-1, H+3", "H+0, H+7", "Tidak otomatis"];

function PackageDialog({ pkg, onClose }: { pkg?: FeePackage; onClose: () => void }) {
  const [f, setF] = useState({ name: pkg?.name ?? "", desc: pkg?.desc ?? "", appliesTo: pkg?.appliesTo ?? "", amount: pkg ? String(pkg.amount) : "", cycle: pkg?.cycle ?? "monthly" });
  const [touched, setTouched] = useState(false);
  const { loading, run } = useServerAction();
  const err = { name: wajib(f.name, "Nama paket"), appliesTo: wajib(f.appliesTo, "Berlaku untuk"), amount: Number(f.amount) >= 1000 ? undefined : "Isi nominal minimal Rp1.000" };
  const show = (k: keyof typeof err) => (touched ? err[k] : undefined);
  const submit = () => {
    setTouched(true);
    if (Object.values(err).some(Boolean)) return;
    void run(() => { savePackage({ ...f, id: pkg?.id, name: f.name.trim(), amount: Number(f.amount) }); toast(pkg ? "Paket diperbarui" : "Paket ditambahkan"); onClose(); });
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={pkg ? "Edit paket" : "Tambah paket"} footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} onClick={submit}>Simpan</Button></>}>
      <div className="flex flex-col gap-4">
        <Input label="Nama paket" value={f.name} error={show("name")} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <Input label="Keterangan (opsional)" value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} />
        <Input label="Berlaku untuk" value={f.appliesTo} error={show("appliesTo")} onChange={(e) => setF({ ...f, appliesTo: e.target.value })} />
        <Input label="Nominal (Rp)" inputMode="numeric" value={f.amount} error={show("amount")} onChange={(e) => setF({ ...f, amount: e.target.value.replace(/\D/g, "") })} />
        <Select label="Siklus" value={f.cycle} onChange={(e) => setF({ ...f, cycle: e.target.value as FeePackage["cycle"] })}><option value="monthly">Bulanan</option><option value="once">Sekali</option></Select>
        {pkg && <Note>Nominal baru berlaku untuk tagihan berikutnya. Tagihan yang sudah terbit tidak berubah.</Note>}
      </div>
    </Dialog>
  );
}

function ScholarshipDialog({ v, onClose }: { v: View; onClose: () => void }) {
  const [id, setId] = useState("");
  const [reason, setReason] = useState("");
  const { loading, run } = useServerAction();
  const busy = new Set(v.pendingApprovals.filter((a) => a.type === "scholarship").map((a) => a.playerId));
  const p = v.player(id);
  const owner = v.role === "owner";
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={owner ? "Beri beasiswa 50%" : "Ajukan beasiswa 50%"} desc={owner ? "Langsung berlaku karena Anda owner." : "Berlaku setelah disetujui owner."} footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} disabled={!p || !reason.trim()} onClick={() => run(() => { const direct = addApproval({ type: "scholarship", title: `Beasiswa 50%: ${p?.name}`, by: actorLabel(), playerId: id, reason: reason.trim(), detail: "Potongan 50% iuran bulanan selama musim berjalan." }); toast(direct ? `Beasiswa ${p?.name} berlaku` : "Pengajuan terkirim ke owner"); onClose(); })}>{owner ? "Berikan beasiswa" : "Ajukan ke owner"}</Button></>}>
      <div className="flex flex-col gap-4">
        <Select label="Pemain" value={id} onChange={(e) => setId(e.target.value)}><option value="">Pilih pemain</option>{v.active.filter((x) => x.teamId && !x.scholarship && !busy.has(x.id)).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select>
        <Textarea label="Alasan" value={reason} onChange={(e) => setReason(e.target.value)} />
      </div>
    </Dialog>
  );
}

function PaketPage() {
  const v = useView();
  const only = useSearchParams().get("tab") === "diskon";
  const [edit, setEdit] = useState<{ pkg?: FeePackage } | null>(null);
  const [scholar, setScholar] = useState(false);
  const { run } = useServerAction();
  const users = (f: FeePackage) => v.active.filter((p) => v.team(p.teamId)?.fee === f.id).length;
  const scholars = v.active.filter((p) => p.scholarship).length + v.invoices.filter((i) => i.period === v.period && i.note?.startsWith("Beasiswa")).length;
  const setting = (k: keyof BillingSettings) => (e: { target: { value: string } }) => { const value = e.target.value; useDemo.setState((s) => ({ billing: { ...s.billing, [k]: value } })); toast("Pengaturan tagihan disimpan"); };
  const discounts = (
    <Card className="flex flex-col gap-3">
      <h2 className="t-h3">Diskon & beasiswa</h2>
      {v.discounts.map((d) => <div key={d.id} className="rounded-control bg-canvas px-3 py-2"><Toggle label={d.name} desc={d.id === "d_scholar" ? `${d.desc} · ${scholars} aktif` : d.desc} checked={d.active} onChange={() => run(() => { toggleDiscount(d.id); toast(`${d.name} ${d.active ? "dimatikan" : "diaktifkan"}`); })} /></div>)}
      <Button variant="secondary" disabled={!v.discounts.find((d) => d.id === "d_scholar")?.active || !v.active.length} onClick={() => setScholar(true)}>{v.role === "owner" ? "Beri beasiswa" : "Ajukan beasiswa"}</Button>
      <p className="t-caption text-ink-2">Perubahan berlaku untuk tagihan berikutnya. Diskon saudara dihitung otomatis.</p>
    </Card>
  );
  return (
    <>
      <PageHeader title="Iuran & tagihan" sub="Atur paket iuran, diskon, dan beasiswa"><Button onClick={() => setEdit({})}>Tambah paket</Button></PageHeader>
      <DuesTabs value={only ? "diskon" : "paket"} />
      {only ? <div className="max-w-[560px]">{discounts}</div> : (
        <div className="flex items-start gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <Table caption="Paket iuran" rows={v.feePackages} rowKey={(f) => f.id} empty={<EmptyState icon={Wallet} title="Belum ada paket iuran" desc="Paket menentukan nominal tagihan tiap pemain."><Button onClick={() => setEdit({})}>Tambah paket</Button></EmptyState>} columns={[
              { key: "p", header: "Paket", cell: (f) => <span className="flex items-center gap-2.5"><Avatar initials={inisial(f.name)} /><span><span className="t-medium block">{f.name}</span><span className="t-caption text-ink-2">{f.desc}</span></span></span> },
              { key: "b", header: "Berlaku untuk", cell: (f) => f.appliesTo },
              { key: "n", header: "Nominal", align: "right", cell: (f) => rupiah(f.amount) },
              { key: "s", header: "Siklus", cell: (f) => (f.cycle === "monthly" ? "Bulanan" : <Badge>Sekali</Badge>) },
              { key: "c", header: "Pemain", align: "right", cell: (f) => (f.cycle === "once" ? "–" : users(f)) },
              { key: "a", header: <span className="sr-only">Aksi</span>, width: 56, cell: (f) => { const used = users(f) > 0 || v.invoices.some((i) => i.packageId === f.id) || f.id === "fee_reg_once"; return <MoreMenu label={`Aksi untuk ${f.name}`} items={[{ label: "Edit paket", onSelect: () => setEdit({ pkg: f }) }, { label: used ? "Hapus (sedang dipakai)" : "Hapus", danger: true, disabled: used, onSelect: () => { removePackage(f.id); toast("Paket dihapus", { tone: "info" }); } }]} />; } },
            ]} />
            <Card className="flex flex-col gap-3.5">
              <h2 className="t-h3">Pengaturan tagihan otomatis</h2>
              <div className="grid grid-cols-3 gap-4">
                <Select label="Tanggal terbit" value={v.billing.issueDay} onChange={setting("issueDay")}>{ISSUE.map((x) => <option key={x}>{x}</option>)}</Select>
                <Select label="Jatuh tempo" value={v.billing.dueDay} onChange={setting("dueDay")}>{DUE.map((x) => <option key={x}>{x}</option>)}</Select>
                <Select label="Pengingat WhatsApp" value={v.billing.reminders} onChange={setting("reminders")}>{REMIND.map((x) => <option key={x}>{x}</option>)}</Select>
              </div>
            </Card>
          </div>
          <div className="w-[380px] shrink-0">{discounts}</div>
        </div>
      )}
      {edit && <PackageDialog pkg={edit.pkg} onClose={() => setEdit(null)} />}
      {scholar && <ScholarshipDialog v={v} onClose={() => setScholar(false)} />}
    </>
  );
}

export default function Page() {
  return <Suspense><PaketPage /></Suspense>;
}
