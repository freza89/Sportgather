const HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const HARI_PANJANG = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

const angka = new Intl.NumberFormat("id-ID");
const desimal = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

export const rupiah = (n: number) => `Rp${angka.format(n)}`;

/** Rp44,1 jt */
export const rupiahRingkas = (n: number) =>
  n >= 1_000_000 ? `Rp${desimal.format(n / 1_000_000)} jt` : rupiah(n);

export const persen = (rasio: number) => `${Math.round(rasio * 100)}%`;

function parts(iso: string) {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return { hari: d.getUTCDay(), tgl: d.getUTCDate(), bulan: BULAN[d.getUTCMonth()], tahun: d.getUTCFullYear() };
}

/** Kam, 7 Okt 2027 */
export function tanggal(iso: string) {
  const p = parts(iso);
  return `${HARI[p.hari]}, ${p.tgl} ${p.bulan} ${p.tahun}`;
}
/** Selasa, 5 Okt 2027 */
export function tanggalPanjang(iso: string) {
  const p = parts(iso);
  return `${HARI_PANJANG[p.hari]}, ${p.tgl} ${p.bulan} ${p.tahun}`;
}
/** 5 Okt 2027 */
export function tanggalSaja(iso: string) {
  const p = parts(iso);
  return `${p.tgl} ${p.bulan} ${p.tahun}`;
}

/** 0812-••••-4455 */
export function samarkanWa(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return `${digits.slice(0, 4)}-••••-${digits.slice(-4)}`;
}
export const samarkanRekening = (last4: string) => `•••• ${last4}`;

/** Kam, 7 Okt */
export function tanggalPendek(iso: string) {
  const p = parts(iso);
  return `${HARI[p.hari]}, ${p.tgl} ${p.bulan}`;
}
/** 7 Okt */
export function tanggalBulan(iso: string) {
  const p = parts(iso);
  return `${p.tgl} ${p.bulan}`;
}
export function hariTanggal(iso: string) {
  const p = parts(iso);
  return { hari: HARI[p.hari], tgl: p.tgl };
}

const BULAN_PANJANG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
/** "2027-10" menjadi "Oktober 2027" atau "Okt 2027" */
export function periode(p: string, pendek = false) {
  const [y, m] = p.split("-").map(Number);
  return `${(pendek ? BULAN : BULAN_PANJANG)[m - 1]} ${y}`;
}
export const bulanPendek = (p: string) => BULAN[Number(p.slice(5, 7)) - 1];

export function tambahHari(iso: string, n: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
/** Selisih hari b - a */
export const selisihHari = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
/** Tujuh tanggal Senin–Minggu yang memuat `iso`. */
export function mingguDari(iso: string) {
  const day = (new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => tambahHari(iso, i - day));
}
export function rentang(a: string, b: string) {
  return a.slice(0, 7) === b.slice(0, 7) ? `${parts(a).tgl} – ${tanggalSaja(b)}` : `${tanggalBulan(a)} – ${tanggalSaja(b)}`;
}

export const inisial = (name: string) =>
  name.replace(/^(Bu|Pak)\s+/, "").split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
/** "Bu Rina Marlina" menjadi "Bu Rina" */
export const sapaan = (name: string) => name.split(" ").slice(0, 2).join(" ");
export const namaDepan = (name: string) => name.split(" ")[0];
export const timPendek = (name: string) => name.replace("Development", "Dev").replace("Mini Basket", "Mini");
export const usia = (a: { years: number; months: number }) => `${a.years} th ${a.months} bln`;
