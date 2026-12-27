import type { Player } from "@/store/types";

export const DOCS = ["Akta kelahiran", "Kartu keluarga", "Pas foto"];
const MAX_MB = 5;

const MISSING: Record<Player["documents"], string[]> = {
  complete: [],
  missing_docs: ["Akta kelahiran", "Kartu keluarga"],
  missing_birth_cert: ["Akta kelahiran"],
  missing_family_card: ["Kartu keluarga"],
  missing_photo: ["Pas foto"],
};

export const missingDocs = (p: Player) => MISSING[p.documents];

/** Status kelengkapan setelah satu dokumen diverifikasi. */
export function documentsAfter(p: Player, doc: string): Player["documents"] {
  const left = missingDocs(p).filter((d) => d !== doc);
  return (Object.keys(MISSING) as Player["documents"][]).find((k) => MISSING[k].join() === left.join()) ?? p.documents;
}

/** Dokumen kiriman orang tua yang menunggu diperiksa admin. */
export const docsToReview = (p: Player) => DOCS.filter((d) => p.docUploads?.[d]?.status === "review");

export const docFileError = (f: File) => (!/\.(png|jpe?g|pdf)$/i.test(f.name) ? "Gunakan JPG, PNG, atau PDF" : f.size > MAX_MB * 1024 * 1024 ? `Ukuran file melebihi ${MAX_MB} MB` : undefined);
