"use client";
import { Camera } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/display";

const MAX_MB = 10;
const SIZE = 256;

/** Dipotong persegi dari tengah dan diperkecil agar muat di penyimpanan browser. */
async function toSquare(file: File) {
  const img = await createImageBitmap(file);
  const side = Math.min(img.width, img.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.fillStyle = "white"; // PNG transparan tidak menjadi hitam di JPEG
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  img.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}

export function PhotoPicker({ initials, value, onChange }: { initials: string; value?: string; onChange: (photo?: string) => void }) {
  const id = useId();
  const [error, setError] = useState<string>();
  const pick = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Pilih file foto, misalnya JPG atau PNG");
    if (file.size > MAX_MB * 1024 * 1024) return setError(`Ukuran foto maksimal ${MAX_MB} MB`);
    try {
      onChange(await toSquare(file));
      setError(undefined);
    } catch {
      setError("Foto tidak bisa dibaca. Coba JPG atau PNG.");
    }
  };
  return (
    <div className="flex items-center gap-4">
      <Avatar initials={initials} photo={value} size={72} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1">
          <label htmlFor={id} className="t-button flex h-10 cursor-pointer items-center gap-2 rounded-control border border-line bg-surface px-4 focus-within:outline-2 focus-within:outline-brand-dark hover:bg-canvas">
            <Camera size={18} strokeWidth={1.75} aria-hidden /> {value ? "Ganti foto" : "Unggah foto"}
            <input id={id} type="file" accept="image/*" className="sr-only" onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          {value && <Button variant="ghost" onClick={() => onChange(undefined)}>Hapus</Button>}
        </div>
        <p role={error ? "alert" : undefined} className={error ? "t-caption mt-1.5 text-danger" : "t-caption mt-1.5 text-ink-2"}>{error ?? "Foto hanya disimpan di browser ini."}</p>
      </div>
    </div>
  );
}
