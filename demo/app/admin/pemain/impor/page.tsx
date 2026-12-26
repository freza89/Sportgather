"use client";
import { Check, FileSpreadsheet } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Avatar, Badge, Card, Note, ProgressBar, StatCard } from "@/components/ui/display";
import { Checkbox, Dropzone, IconBox, Stepper } from "@/components/ui/extra";
import { Input, Select } from "@/components/ui/form";
import { Table } from "@/components/ui/table";
import { downloadCsv } from "@/lib/csv";
import { inisial, tanggalSaja } from "@/lib/format";
import { kuFor, kuLabel } from "@/lib/ku";
import { serverDelay } from "@/lib/server";
import { useServerAction } from "@/lib/use-server-action";
import { parseTanggal } from "@/lib/validasi";
import { importPlayers, undoImport } from "@/store/actions/people";
import { toast } from "@/store/toast";
import type { ImportRow } from "@/store/types";
import { useView } from "@/store/view";

const COLUMNS: [string, string][] = [["Nama Lengkap", "Nama pemain"], ["Tgl Lahir", "Tanggal lahir"], ["L/P", "Jenis kelamin"], ["Sekolah", "Sekolah"], ["Nama Ortu", "Nama orang tua"], ["No WA", "WhatsApp orang tua"], ["Posisi", "Posisi"], ["No Jersey", "Nomor"], ["Catatan Medis", "Riwayat medis"]];
const TARGETS = [...COLUMNS.map((c) => c[1]), "Abaikan kolom ini"];
/** Pemain contoh yang benar-benar masuk ke daftar saat impor dijalankan. */
const SAMPLE = [
  { name: "Gilang Mahesa", dob: "2016-04-18" }, { name: "Naufal Akbar", dob: "2014-08-02" }, { name: "Tiara Larasati", dob: "2017-11-23" }, { name: "Yoga Prasetya", dob: "2013-01-09" }, { name: "Keisha Putri", dob: "2018-06-30" },
];

export default function ImporPage() {
  const v = useView();
  const data = v.importPreview;
  const [step, setStep] = useState(0);
  const [file, setFile] = useState<string>();
  const [error, setError] = useState<string>();
  const [map, setMap] = useState(COLUMNS.map((c) => c[1]));
  const [rows, setRows] = useState<ImportRow[]>(data.sample);
  const [invite, setInvite] = useState(true);
  const [progress, setProgress] = useState<number | null>(null);
  const [done, setDone] = useState<string[] | null>(null);
  const { loading, run } = useServerAction();

  const okRow = (r: ImportRow) => r.status === "ready" || (r.status === "fix" && !!parseTanggal(r.dob));
  const fixed = rows.filter((r) => r.status === "fix" && okRow(r)).length;
  const ready = data.ready + fixed;
  const bad = data.fix - fixed + data.duplicate;
  const room = Math.max(0, v.club.plan.maxAthletes - v.active.length);
  const take = SAMPLE.slice(0, room);
  const dupMap = map.filter((m) => m !== TARGETS.at(-1)).some((m, i, a) => a.indexOf(m) !== i);
  const lost = ["Nama pemain", "Tanggal lahir", "WhatsApp orang tua"].filter((c) => !map.includes(c));

  const pick = (f: File) => {
    const e = !/\.(xlsx?|csv)$/i.test(f.name) ? "Gunakan file Excel (.xlsx) atau CSV" : f.size > 5 * 1024 * 1024 ? "Ukuran file melebihi 5 MB" : undefined;
    setError(e);
    if (!e) load(f.name);
  };
  const load = (name: string) => run(() => { setFile(name); setStep(1); });
  const start = async () => {
    for (const p of [15, 45, 75, 100]) {
      setProgress(p);
      await serverDelay();
    }
    const ids = importPlayers(take, invite);
    setDone(ids);
    setProgress(null);
    toast(`${ready} baris diproses, ${ids.length} pemain contoh ditambahkan`);
  };
  const undo = () => { if (done) undoImport(done); setDone(null); toast("Impor diurungkan", { tone: "info" }); };

  return (
    <>
      <PageHeader title="Impor data pemain" sub="Pindahkan data dari Excel/Google Sheets dalam 3 langkah">
        <Button variant="secondary" onClick={() => { downloadCsv("template-pemain.csv", COLUMNS.map((c) => c[0]), [["Contoh Nama", "14-09-2015", "L", "SD Contoh", "Bu Contoh", "0812-0000-0000", "Guard", 10, ""]]); toast("Template diunduh"); }}>Unduh template</Button>
      </PageHeader>
      <Stepper steps={["Unggah file", "Cocokkan kolom", "Tinjau & impor"]} current={done ? 3 : step} />
      {step === 0 && (
        <Card className="flex max-w-[744px] flex-col gap-4">
          <Dropzone title="Tarik file ke sini atau ketuk untuk memilih" hint=".xlsx atau .csv, maks. 1.000 baris / 5 MB" accept=".xlsx,.xls,.csv" onFile={pick} error={error} />
          <Note>Demo selalu memakai data contoh. Isi file Anda tidak dibaca dan tidak dikirim ke mana pun.</Note>
          <Button className="self-start" loading={loading} onClick={() => load(data.file)}>Pakai file contoh</Button>
        </Card>
      )}
      {step === 1 && (
        <div className="flex max-w-[744px] flex-col gap-4">
          <Table caption="Pemetaan kolom" rows={COLUMNS.map((c, i) => ({ from: c[0], i }))} rowKey={(r) => r.from} columns={[
            { key: "f", header: `Kolom di ${file}`, cell: (r) => <span className="t-medium">{r.from}</span> },
            { key: "t", header: "Masuk ke", width: "55%", cell: (r) => <Select label={`Tujuan kolom ${r.from}`} value={map[r.i]} onChange={(e) => setMap(map.map((m, i) => (i === r.i ? e.target.value : m)))}>{TARGETS.map((t) => <option key={t}>{t}</option>)}</Select> },
          ]} />
          {dupMap && <Note tone="warning">Ada dua kolom yang masuk ke tujuan yang sama.</Note>}
          {lost.length > 0 && <Note tone="warning">Kolom wajib belum dipilih: {lost.join(", ")}.</Note>}
          <div className="flex gap-3"><Button variant="secondary" onClick={() => setStep(0)}>Kembali</Button><Button loading={loading} disabled={dupMap || lost.length > 0} onClick={() => run(() => setStep(2))}>Lanjut tinjau data</Button></div>
        </div>
      )}
      {step === 2 && (
        <div className="flex items-start gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <Card className="flex items-center gap-3.5 px-4 py-3.5"><IconBox icon={FileSpreadsheet} size={42} /><span className="min-w-0 flex-1"><span className="t-medium block truncate">{file}</span><span className="t-caption text-ink-2">{data.rows} baris · {data.columnsMatched} kolom dicocokkan</span></span>{!done && <Button variant="ghost" onClick={() => setStep(0)}>Ganti file</Button>}</Card>
            <div className="grid grid-cols-3 gap-4"><StatCard label="Siap diimpor" value={String(ready)} /><StatCard label="Perlu diperbaiki" value={String(data.fix - fixed)} /><StatCard label="Duplikat" value={String(data.duplicate)} /></div>
            <Table caption="Contoh baris yang ditinjau" rows={rows} rowKey={(r) => String(r.row)} columns={[
              { key: "b", header: "Baris", width: 72, cell: (r) => r.row },
              { key: "n", header: "Nama pemain", cell: (r) => <span className="flex items-center gap-2.5"><Avatar initials={inisial(r.name)} /><span className="t-medium">{r.name}</span></span> },
              { key: "d", header: "Tgl lahir", width: 170, cell: (r) => r.status === "fix" ? <Input label={`Tgl lahir ${r.name}`} placeholder="HH-BB-TTTT" value={r.dob} error={r.dob && !okRow(r) ? "Tanggal tidak ada di kalender" : undefined} onChange={(e) => setRows(rows.map((x) => (x.row === r.row ? { ...x, dob: e.target.value } : x)))} /> : r.dob },
              { key: "k", header: "KU", cell: (r) => { const iso = parseTanggal(r.dob); return iso ? kuLabel(kuFor(iso, v.acuan, v.kuRule)) : "–"; } },
              { key: "s", header: "Status", cell: (r) => okRow(r) ? <Badge tone="success">Siap</Badge> : <Badge tone={r.status === "duplicate" ? "danger" : "warning"}>{r.issue}</Badge> },
            ]} />
          </div>
          <Card className="flex w-[360px] shrink-0 flex-col gap-3.5">
            {done ? (
              <>
                <h2 className="t-h3">Impor selesai</h2>
                <Note tone="success">{ready} baris diproses. Demo menambahkan {done.length} pemain contoh ke daftar.</Note>
                <ButtonLink block href="/admin/pemain">Lihat daftar pemain</ButtonLink>
                <Button block variant="secondary" onClick={undo}>Urungkan impor</Button>
                <p className="t-caption text-ink-2">Impor bisa diurungkan dalam 24 jam.</p>
              </>
            ) : (
              <>
                <h2 className="t-h3">Setelah impor</h2>
                {[`KU dihitung otomatis dari acuan ${v.primary?.name ?? "kompetisi"} ${tanggalSaja(v.acuan)}`, `Undangan WhatsApp bisa dikirim ke orang tua`, "Baris bermasalah bisa diunduh & diperbaiki"].map((t) => <p key={t} className="t-small flex gap-2.5 text-ink-2"><Check size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-brand-dark" aria-hidden />{t}</p>)}
                <Checkbox label="Kirim undangan ke orang tua" checked={invite} onChange={setInvite} />
                {room === 0 && <Note tone="danger">Batas {v.club.plan.maxAthletes} atlet paket {v.club.plan.name} sudah penuh.</Note>}
                {progress === null ? <Button block disabled={!room} onClick={start}>Impor {ready} pemain</Button> : <div role="status" className="flex flex-col gap-2"><p className="t-small text-ink-2">Mengimpor… {progress}%</p><ProgressBar label="Kemajuan impor" value={progress} max={100} tone="brand" /></div>}
                <Button block variant="secondary" disabled={!bad} onClick={() => { const b = rows.filter((r) => !okRow(r)); downloadCsv("baris-bermasalah.csv", ["Baris", "Nama", "Tgl lahir", "Masalah"], b.map((r) => [r.row, r.name, r.dob, r.issue])); toast(`Contoh ${b.length} baris bermasalah diunduh`); }}>Unduh {bad} baris bermasalah</Button>
              </>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
