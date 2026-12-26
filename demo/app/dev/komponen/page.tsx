"use client";
import { useState, type ReactNode } from "react";
import { Button, type ButtonVariant } from "@/components/ui/button";
import {
  Avatar, Badge, Card, EmptyState, ErrorState, Logo, Note, ProgressBar, ScoreDots, Skeleton, StatCard, type BadgeTone,
} from "@/components/ui/display";
import { Input, Select, Textarea, Toggle } from "@/components/ui/form";
import { Chip, Tabs } from "@/components/ui/nav";
import { Dialog, Drawer, Sheet } from "@/components/ui/overlay";
import { Table } from "@/components/ui/table";
import { KU_LIST } from "@/lib/constants";
import { persen, rupiah, rupiahRingkas, tanggal } from "@/lib/format";
import { ageAt, kuFor, kuLabel } from "@/lib/ku";
import { activePlayers, attendanceRate, duesSummary } from "@/lib/stats";
import { useServerAction } from "@/lib/use-server-action";
import { selectAcuan, useDemo, useHydrated } from "@/store";
import { toast } from "@/store/toast";
import type { Invoice } from "@/store/types";

const BUTTONS: [ButtonVariant, string][] = [
  ["primary", "Utama"], ["secondary", "Sekunder"], ["ghost", "Teks"], ["dark", "Gelap"], ["danger", "Bahaya"],
];
const BADGES: [BadgeTone, string][] = [
  ["success", "Lunas"], ["warning", "Menunggu"], ["danger", "Terlambat"], ["info", "Baru"],
  ["neutral", "Belum mulai"], ["brand", "Acuan utama"], ["green", "KU12"],
];
const SWATCHES = [
  ["brand", "bg-brand"], ["brand-dark", "bg-brand-dark"], ["brand-tint", "bg-brand-tint"], ["cream", "bg-cream"],
  ["navy-900", "bg-navy-900"], ["navy-700", "bg-navy-700"], ["navy-muted", "bg-navy-muted"], ["canvas", "bg-canvas"],
  ["line", "bg-line"], ["ink-2", "bg-ink-2"], ["ink-3", "bg-ink-3"], ["success", "bg-success"],
  ["warning", "bg-warning"], ["danger", "bg-danger"], ["info", "bg-info"],
];
const TYPES = [
  ["t-display", "Display 28"], ["t-h1", "Heading H1 22"], ["t-h2", "Heading H2 18"], ["t-h3", "Heading H3 16"], ["t-stat", "142"],
  ["t-body", "Body 14"], ["t-medium", "Body Medium 14"], ["t-small", "Body Small 13"], ["t-caption", "Caption 12"], ["t-caption-bold", "Caption Bold 12"],
];
const STATUS: Record<Invoice["status"], [BadgeTone, string]> = {
  paid: ["success", "Lunas"], pending: ["warning", "Menunggu"], overdue: ["danger", "Terlambat"],
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3.5">
      <h2 className="t-h2">{title}</h2>
      {children}
    </section>
  );
}

export default function KomponenPage() {
  const hydrated = useHydrated();
  const s = useDemo();
  const [tab, setTab] = useState("tagihan");
  const [chip, setChip] = useState<number | null>(null);
  const [toggle, setToggle] = useState(true);
  const [overlay, setOverlay] = useState<"dialog" | "sheet" | "drawer" | null>(null);
  const { loading, run } = useServerAction();

  if (!hydrated) return <main className="p-8"><Skeleton className="h-96" /></main>;

  const acuan = selectAcuan(s);
  const active = activePlayers(s.players);
  const dues = duesSummary(s.invoices, "2027-10");
  const rows = active.filter((p) => chip === null || kuFor(p.dob, acuan, s.kuRule) === chip);
  const close = (open: boolean) => !open && setOverlay(null);

  return (
    <main className="mx-auto flex max-w-[1192px] flex-col gap-10 px-4 pt-8 pb-28 md:px-8">
      <div className="flex flex-col gap-3">
        <h1 className="t-h1">Komponen dasar</h1>
        <p className="t-body text-ink-2">Halaman pengecekan visual. Angka di bawah dihitung dari data di store.</p>
        <div className="flex flex-wrap items-center gap-4">
          <Logo />
          <span className="rounded-control bg-navy-900 p-3"><Logo variant="dark" /></span>
        </div>
      </div>

      <Section title="Warna">
        <div className="flex flex-wrap gap-3">
          {SWATCHES.map(([name, bg]) => (
            <div key={name} className="flex w-20 flex-col gap-1.5">
              <span className={`h-12 rounded-control border border-line ${bg}`} />
              <span className="t-caption text-ink-2">{name}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Tipografi">
        <Card className="flex flex-wrap items-baseline gap-x-8 gap-y-3">
          {TYPES.map(([cls, label]) => <span key={cls} className={cls}>{label}</span>)}
        </Card>
      </Section>

      <Section title="Tombol">
        <div className="flex flex-wrap gap-3">
          {BUTTONS.map(([v, label]) => <Button key={v} variant={v}>{label}</Button>)}
          <Button disabled>Nonaktif</Button>
          <Button loading={loading} onClick={() => run(() => toast("Tersimpan"))}>Coba aksi server</Button>
        </div>
      </Section>

      <Section title="Badge, avatar, skor">
        <div className="flex flex-wrap items-center gap-3">
          {BADGES.map(([t, label]) => <Badge key={t} tone={t}>{label}</Badge>)}
          <Avatar initials="AF" size={28} />
          <Avatar initials="AF" size={40} />
          <Avatar initials="AF" size={72} />
          <ScoreDots score={4} />
        </div>
      </Section>

      <Section title="Kartu statistik">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Pemain aktif" value={String(active.length)} hint={s.club.season.name} />
          <StatCard label="Kehadiran 30 hari" value={persen(attendanceRate(s.players))} hint="Target ≥85%" hintTone="success" />
          <StatCard label="Iuran Oktober terbayar" value={persen(dues.paidRate)} hint={`${rupiahRingkas(dues.paid.amount)} dari ${rupiahRingkas(dues.total)}`} />
          <StatCard label="Tagihan terlambat" value={String(dues.overdue.count)} hint={`${rupiahRingkas(dues.overdue.amount)} · perlu tindak lanjut`} hintTone="danger" />
        </div>
      </Section>

      <Section title="Chip dan tabel">
        <div className="flex flex-wrap gap-2">
          <Chip active={chip === null} onClick={() => setChip(null)}>Semua ({active.length})</Chip>
          {KU_LIST.map((ku) => (
            <Chip key={ku} active={chip === ku} onClick={() => setChip(ku)}>
              KU{ku} ({active.filter((p) => kuFor(p.dob, acuan, s.kuRule) === ku).length})
            </Chip>
          ))}
        </div>
        <Table
          caption="Contoh daftar pemain"
          rows={rows.slice(0, 5)}
          rowKey={(p) => p.id}
          empty={<EmptyState title="Tidak ada pemain" />}
          columns={[
            { key: "nama", header: "Pemain", cell: (p) => <span className="flex items-center gap-2.5"><Avatar initials={p.initials} /><span className="t-medium">{p.name}</span></span> },
            { key: "usia", header: "Usia di tgl acuan", cell: (p) => { const a = ageAt(p.dob, acuan); return `${a.years} th ${a.months} bln`; } },
            { key: "ku", header: "KU", cell: (p) => <Badge tone="green">{kuLabel(kuFor(p.dob, acuan, s.kuRule))}</Badge> },
            { key: "tim", header: "Tim", cell: (p) => s.teams.find((t) => t.id === p.teamId)?.name ?? "Belum ada tim" },
            { key: "iuran", header: "Iuran Okt", align: "right", cell: (p) => { const inv = s.invoices.find((i) => i.playerId === p.id); return inv ? rupiah(inv.amount) : "–"; } },
            { key: "status", header: "Status", cell: (p) => { const inv = s.invoices.find((i) => i.playerId === p.id); return inv ? <Badge tone={STATUS[inv.status][0]}>{STATUS[inv.status][1]}</Badge> : null; } },
          ]}
        />
      </Section>

      <Section title="Tab">
        <Tabs label="Contoh tab" value={tab} onChange={setTab} tabs={[{ value: "tagihan", label: "Tagihan" }, { value: "paket", label: "Paket iuran" }, { value: "diskon", label: "Diskon & beasiswa" }]} />
      </Section>

      <Section title="Isian">
        <Card className="grid gap-5 md:grid-cols-2">
          <Input label="Nama klub" placeholder="Contoh: Belajar Basket Akademi" />
          <Input label="Nomor WhatsApp" defaultValue="0812" error="Nomor belum lengkap, contoh 0812-3456-7890" />
          <Select label="Kota" defaultValue="Bandung"><option>Bandung</option><option>Cimahi</option></Select>
          <Toggle label="Kirim juga ke WhatsApp" desc="Pesan masuk ke kotak simulasi." checked={toggle} onChange={setToggle} />
          <Textarea label="Pesan" hint="Maksimal 500 karakter" placeholder="Tulis pesan untuk orang tua" />
          <div className="flex flex-col gap-4">
            <p className="t-small text-ink-2">Pemakaian paket: {active.length} dari {s.club.plan.maxAthletes} pemain</p>
            <ProgressBar label="Pemakaian paket" value={active.length} max={s.club.plan.maxAthletes} />
            <ProgressBar label="Contoh normal" value={6} max={10} />
          </div>
        </Card>
      </Section>

      <Section title="Catatan">
        <div className="grid gap-3 md:grid-cols-2">
          <Note tone="info">Tanggal acuan KU: {tanggal(acuan)}.</Note>
          <Note tone="success">Rekening klub terverifikasi.</Note>
          <Note tone="warning">Tidak ada sinyal. Absensi disimpan di perangkat.</Note>
          <Note tone="danger">Asma ringan, bawa inhaler saat latihan.</Note>
        </div>
      </Section>

      <Section title="Lapisan dan toast">
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setOverlay("dialog")}>Dialog</Button>
          <Button variant="secondary" onClick={() => setOverlay("sheet")}>Sheet</Button>
          <Button variant="secondary" onClick={() => setOverlay("drawer")}>Drawer</Button>
          <Button variant="secondary" onClick={() => toast("Permintaan ditolak", { tone: "info", action: { label: "Urungkan", onClick: () => toast("Dibatalkan") } })}>Toast + Urungkan</Button>
          <Button
            variant="secondary"
            onClick={() => {
              const g = s.guardians[0];
              s.pushWa({ to: g.phone, toName: g.name, kind: "reminder", text: `Halo ${g.name}, iuran Ahmad ${rupiah(450000)} jatuh tempo ${tanggal("2027-10-10")}.` });
              toast("Pesan contoh masuk ke kotak WhatsApp");
            }}
          >
            Kirim WhatsApp contoh
          </Button>
        </div>
        <Dialog open={overlay === "dialog"} onOpenChange={close} title="Terapkan aturan baru?" desc="Contoh dialog konfirmasi." footer={<><Button variant="secondary" onClick={() => setOverlay(null)}>Batal</Button><Button onClick={() => setOverlay(null)}>Terapkan</Button></>} />
        <Sheet open={overlay === "sheet"} onOpenChange={close} title="Alasan izin" desc="Contoh sheet dari bawah."><Textarea label="Alasan (opsional)" /></Sheet>
        <Drawer open={overlay === "drawer"} onOpenChange={close} title="Rincian transaksi"><EmptyState title="Belum ada transaksi" /></Drawer>
      </Section>

      <Section title="State kosong, memuat, gagal">
        <div className="grid gap-5 md:grid-cols-3">
          <Card><EmptyState title="Tidak ada permintaan menunggu" /></Card>
          <Card className="flex flex-col gap-3"><Skeleton className="h-6 w-1/2" /><Skeleton className="h-24" /></Card>
          <Card><ErrorState message="Data gagal dimuat." onRetry={() => toast("Dimuat ulang")} /></Card>
        </div>
      </Section>
    </main>
  );
}
