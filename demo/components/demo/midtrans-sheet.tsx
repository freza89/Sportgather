"use client";
import { Copy, QrCode, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/display";
import { Select } from "@/components/ui/form";
import { Sheet } from "@/components/ui/overlay";
import { rupiah } from "@/lib/format";
import { useServerAction } from "@/lib/use-server-action";
import { toast } from "@/store/toast";

export type PayKind = "qris" | "va" | "ewallet";
const VA = { BCA: "80777 0812 2233 4455", Mandiri: "89022 0812 2233 4455", BNI: "88102 0812 2233 4455", BRI: "26215 0812 2233 4455" };
const SIZE = 25;

/** Pola mirip QR yang bisa digambar sebagai SVG. Sengaja bukan kode sungguhan. */
function qrPath(seed: string) {
  let h = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  let d = "";
  const finder = (x: number, y: number) => [[0, 0], [SIZE - 7, 0], [0, SIZE - 7]].some(([a, b]) => x >= a - 1 && x < a + 8 && y >= b - 1 && y < b + 8);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      h = (h * 1103515245 + 12345) >>> 0;
      if (!finder(x, y) && (h >>> 16) % 2) d += `M${x} ${y}h1v1h-1z`;
    }
  for (const [x, y] of [[0, 0], [SIZE - 7, 0], [0, SIZE - 7]]) d += `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
  return d;
}
const qrSvg = (seed: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${SIZE + 4} ${SIZE + 4}" width="580" height="580"><rect x="-2" y="-2" width="100%" height="100%" fill="#FFFFFF"/><path fill="#0B121A" fill-rule="evenodd" d="${qrPath(seed)}"/></svg>`;

function useCountdown(seconds: number) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const t = setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  return `${String(Math.floor(left / 3600)).padStart(2, "0")}:${String(Math.floor(left / 60) % 60).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
}

/** Tiruan halaman bayar Midtrans. `onPaid` menerima nama metode untuk dicatat di tagihan. */
export function MidtransSheet({ kind, amount, orderId, onClose, onPaid, onExpired }: { kind: PayKind; amount: number; orderId: string; onClose: () => void; onPaid: (method: string) => void; onExpired: () => void }) {
  const [bank, setBank] = useState<keyof typeof VA>("BCA");
  const [wallet, setWallet] = useState("GoPay");
  const [busy, setBusy] = useState<"paid" | "expired" | null>(null);
  const { loading, run } = useServerAction();
  const time = useCountdown(kind === "va" ? 24 * 3600 - 1 : 15 * 60);
  const method = kind === "qris" ? "QRIS" : kind === "va" ? `VA ${bank}` : wallet;

  const saveQr = () => {
    const url = URL.createObjectURL(new Blob([qrSvg(orderId)], { type: "image/svg+xml" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `qris-demo-${orderId}.svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Gambar QR disimpan");
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(VA[bank].replaceAll(" ", ""));
      toast("Nomor Virtual Account disalin");
    } catch {
      toast("Gagal menyalin. Salin nomor secara manual.", { tone: "warning" });
    }
  };

  return (
    <Sheet open onOpenChange={(o) => !o && !loading && onClose()} title="Midtrans (simulasi)" desc={`${rupiah(amount)} · pesanan ${orderId}`}>
      <div className="flex flex-col items-stretch gap-4">
        <div className="flex items-center justify-between"><span className="t-small text-ink-2">Bayar dalam</span><Badge tone="warning">{time}</Badge></div>
        {kind === "qris" && (
          <div className="flex flex-col items-center gap-2">
            <svg role="img" aria-label="Kode QR contoh, tidak bisa dipindai" viewBox={`0 0 ${SIZE} ${SIZE}`} className="size-40"><path fill="currentColor" fillRule="evenodd" d={qrPath(orderId)} /></svg>
            <p className="t-caption text-ink-2">Kode contoh, tidak bisa dipindai</p>
            <Button variant="ghost" onClick={saveQr}><QrCode size={18} strokeWidth={1.75} aria-hidden /> Simpan gambar</Button>
          </div>
        )}
        {kind === "va" && (
          <>
            <Select label="Bank" value={bank} onChange={(e) => setBank(e.target.value as keyof typeof VA)}>{Object.keys(VA).map((b) => <option key={b}>{b}</option>)}</Select>
            <div className="flex items-center justify-between gap-3 rounded-control bg-canvas p-3.5"><span><span className="t-caption block text-ink-2">Nomor Virtual Account (contoh)</span><span className="t-h3">{VA[bank]}</span></span><Button variant="secondary" onClick={copy}><Copy size={18} strokeWidth={1.75} aria-hidden /> Salin</Button></div>
          </>
        )}
        {kind === "ewallet" && (
          <>
            <Select label="E-wallet" value={wallet} onChange={(e) => setWallet(e.target.value)}><option>GoPay</option><option>ShopeePay</option></Select>
            <Button variant="secondary" onClick={() => toast(`Di produk asli, aplikasi ${wallet} terbuka di sini`, { tone: "info" })}><Smartphone size={18} strokeWidth={1.75} aria-hidden /> Buka aplikasi {wallet}</Button>
          </>
        )}
        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <Button block loading={loading && busy === "paid"} disabled={loading} onClick={() => { setBusy("paid"); void run(() => onPaid(method)); }}>Simulasikan pembayaran berhasil</Button>
          <Button block variant="secondary" loading={loading && busy === "expired"} disabled={loading} onClick={() => { setBusy("expired"); void run(onExpired); }}>Simulasikan kedaluwarsa</Button>
        </div>
      </div>
    </Sheet>
  );
}
