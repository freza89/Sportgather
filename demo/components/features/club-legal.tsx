"use client";
import { FileText } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge, Card, Note } from "@/components/ui/display";
import { Dropzone, IconBox, MoreMenu } from "@/components/ui/extra";
import { Input } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import type { BadgeDef } from "@/lib/badges";
import { CLUB_DOCS, docFileError } from "@/lib/docs";
import { selisihHari, tanggalSaja } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { removeClubDoc, saveClubDoc } from "@/store/actions/club";
import { toast } from "@/store/toast";
import type { Club, ClubDoc } from "@/store/types";

function status(d: ClubDoc | undefined, today: string): BadgeDef {
  if (!d) return ["neutral", "Belum ada"];
  if (!d.until) return ["success", "Tersimpan"];
  const left = selisihHari(today, d.until);
  return left < 0 ? ["danger", "Kedaluwarsa"] : left <= 60 ? ["warning", `Habis ${left} hari lagi`] : ["success", "Berlaku"];
}

function UploadDialog({ type, doc, onClose }: { type: string; doc?: ClubDoc; onClose: () => void }) {
  const [f, setF] = useState({ file: doc?.file ?? "", number: doc?.number ?? "", until: doc?.until ?? "" });
  const [error, setError] = useState<string>();
  const { loading, run } = useServerAction();
  const pick = (file: File) => {
    const e = docFileError(file);
    setError(e);
    if (!e) setF({ ...f, file: file.name });
  };
  const save = () => run(() => {
    saveClubDoc(type, { file: f.file, number: f.number.trim() || undefined, until: f.until || undefined });
    toast(`${type} disimpan`);
    onClose();
  });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={`${doc ? "Ubah" : "Unggah"} ${type}`} footer={<><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} disabled={!f.file} onClick={save}>Simpan dokumen</Button></>}>
      <div className="flex flex-col gap-4">
        <Dropzone title="Pilih foto atau PDF" hint="JPG, PNG, atau PDF, maks. 5 MB" accept="image/*,.pdf" fileName={f.file} error={error} onFile={pick} />
        <Button variant="ghost" className="self-start" onClick={() => { setError(undefined); setF({ ...f, file: `contoh-${type.toLowerCase().replace(/[^a-z]+/g, "-")}.pdf` }); }}>Pakai dokumen contoh</Button>
        <Input label="Nomor dokumen (opsional)" value={f.number} onChange={(e) => setF({ ...f, number: e.target.value })} />
        <Input label="Berlaku sampai (opsional)" type="date" value={f.until} onChange={(e) => setF({ ...f, until: e.target.value })} />
        <Note>Demo: hanya nama file yang dicatat. Jangan memakai dokumen atau nomor asli.</Note>
      </div>
    </Dialog>
  );
}

/** Dokumen legalitas klub. Hanya owner yang bisa membuka Pengaturan klub. */
export function ClubDocuments({ club, today }: { club: Club; today: string }) {
  const [upload, setUpload] = useState<string | null>(null);
  const [view, setView] = useState<string | null>(null);
  const shown = view ? club.docs?.[view] : undefined;
  return (
    <Card className="flex flex-col gap-3 p-6">
      <div className="flex items-center justify-between"><h2 className="t-h3">Dokumen klub</h2><span className="t-caption text-ink-2">{CLUB_DOCS.filter((d) => club.docs?.[d]).length} dari {CLUB_DOCS.length} tersimpan</span></div>
      {CLUB_DOCS.map((type) => {
        const d = club.docs?.[type];
        const [tone, label] = status(d, today);
        return (
          <div key={type} className="flex items-center gap-3 rounded-control bg-canvas p-3">
            <IconBox icon={FileText} />
            <span className="min-w-0 flex-1"><span className="t-medium block">{type}</span><span className="t-caption block truncate text-ink-2">{d ? [d.number && `No. ${d.number}`, d.until && `s.d. ${tanggalSaja(d.until)}`].filter(Boolean).join(" · ") || d.file : "Opsional"}</span></span>
            <Badge tone={tone}>{label}</Badge>
            {d ? (
              <MoreMenu label={`Aksi untuk ${type}`} items={[
                { label: "Lihat", onSelect: () => setView(type) },
                { label: "Ubah", onSelect: () => setUpload(type) },
                { label: "Hapus", danger: true, onSelect: () => { removeClubDoc(type); toast(`${type} dihapus`, { tone: "info", action: { label: "Urungkan", onClick: () => saveClubDoc(type, d) } }); } },
              ]} />
            ) : <Button variant="secondary" aria-label={`Unggah ${type}`} onClick={() => setUpload(type)}>Unggah</Button>}
          </div>
        );
      })}
      <p className="t-caption text-ink-2">Hanya owner yang bisa melihat dokumen ini.</p>
      {upload && <UploadDialog type={upload} doc={club.docs?.[upload]} onClose={() => setUpload(null)} />}
      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)} title={view ?? ""} desc={shown?.number && `No. ${shown.number}`}>
        <div className="flex h-72 flex-col items-center justify-center gap-3 rounded-control bg-canvas text-ink-2"><FileText size={40} strokeWidth={1.25} aria-hidden /><p className="t-medium">{shown?.file}</p><p className="t-small">Gambar contoh, bukan dokumen asli</p></div>
      </Dialog>
    </Card>
  );
}
