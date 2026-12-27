"use client";
import { FileText } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge, Card, Note } from "@/components/ui/display";
import { Dropzone, IconBox } from "@/components/ui/extra";
import { Sheet } from "@/components/ui/overlay";
import type { BadgeDef } from "@/lib/badges";
import { docFileError, DOCS, missingDocs } from "@/lib/docs";
import { useServerAction } from "@/lib/use-server-action";
import { uploadDocument } from "@/store/actions/people";
import { toast } from "@/store/toast";
import type { Player } from "@/store/types";

function UploadSheet({ p, doc, onClose }: { p: Player; doc: string; onClose: () => void }) {
  const [file, setFile] = useState<string>();
  const [error, setError] = useState<string>();
  const { loading, run } = useServerAction();
  const pick = (f: File) => {
    const e = docFileError(f);
    setError(e);
    setFile(e ? undefined : f.name);
  };
  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title={`Unggah ${doc.toLowerCase()}`} desc={p.name}>
      <div className="flex flex-col gap-3">
        <Dropzone title="Pilih foto atau PDF" hint="JPG, PNG, atau PDF, maks. 5 MB" accept="image/*,.pdf" fileName={file} error={error} onFile={pick} />
        <Button variant="ghost" onClick={() => { setError(undefined); setFile(`contoh-${doc.toLowerCase().replaceAll(" ", "-")}.jpg`); }}>Pakai dokumen contoh</Button>
        <Note>Demo: hanya nama file yang dicatat. Dokumen tidak diunggah ke mana pun.</Note>
        <Button block loading={loading} disabled={!file} onClick={() => run(() => { if (!file) return; uploadDocument(p.id, doc, file); toast(`${doc} terkirim, menunggu diperiksa admin`); onClose(); })}>Kirim ke admin</Button>
      </div>
    </Sheet>
  );
}

/** Tab Dokumen di detail anak: orang tua mengunggah, admin memeriksa. */
export function ChildDocuments({ p }: { p: Player }) {
  const [upload, setUpload] = useState<string | null>(null);
  const [view, setView] = useState<string | null>(null);
  const missing = missingDocs(p);
  return (
    <>
      {DOCS.map((d) => {
        const sent = p.docUploads?.[d];
        const none = missing.includes(d);
        const [tone, label]: BadgeDef = sent?.status === "review" ? ["info", "Diperiksa"] : sent ? ["danger", "Ditolak"] : none ? ["warning", "Belum ada"] : ["success", "Terverifikasi"];
        const hint = sent?.status === "review" ? `${sent.file} · menunggu admin` : sent ? `Alasan: ${sent.reason}` : none ? "Wajib diunggah" : "Sudah diverifikasi admin";
        return (
          <Card key={d} className="flex shrink-0 flex-col gap-3 p-3.5">
            <div className="flex items-center gap-3">
              <IconBox icon={FileText} />
              <span className="min-w-0 flex-1"><span className="t-medium block">{d}</span><span className="t-caption block break-words text-ink-2">{hint}</span></span>
              <Badge tone={tone}>{label}</Badge>
            </div>
            <div className="flex gap-2">
              {(sent || !none) && <Button variant="ghost" className="flex-1" aria-label={`Lihat ${d}`} onClick={() => setView(d)}>Lihat</Button>}
              <Button variant={none && !sent ? "primary" : "secondary"} className="flex-1" aria-label={`${sent || !none ? "Ganti" : "Unggah"} ${d}`} onClick={() => setUpload(d)}>{sent || !none ? "Ganti" : "Unggah"}</Button>
            </div>
          </Card>
        );
      })}
      <p className="t-caption text-ink-2">Dokumen hanya bisa dilihat Anda, owner, dan admin klub.</p>
      {upload && <UploadSheet p={p} doc={upload} onClose={() => setUpload(null)} />}
      <Sheet open={!!view} onOpenChange={(o) => !o && setView(null)} title={view ?? ""} desc={p.name}>
        <div className="flex h-60 flex-col items-center justify-center gap-3 rounded-control bg-canvas text-ink-2"><FileText size={40} strokeWidth={1.25} aria-hidden /><p className="t-small">Gambar contoh, bukan dokumen asli</p></div>
      </Sheet>
    </>
  );
}
