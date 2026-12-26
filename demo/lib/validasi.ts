/** Nomor WA Indonesia: 08… atau +62…, 10–13 digit setelah dinormalkan. */
export function waError(value: string) {
  const digits = value.replace(/[\s-]/g, "");
  if (!digits) return "Nomor WhatsApp wajib diisi";
  if (!/^(08|\+628)/.test(digits)) return "Awali dengan 08 atau +62";
  const local = digits.replace(/^\+62/, "0");
  return /^08\d{8,11}$/.test(local) ? undefined : "Nomor belum lengkap, contoh 0812-3456-7890";
}
export const wajib = (value: string, label: string) => (value.trim() ? undefined : `${label} wajib diisi`);

export const formatWa = (value: string) =>
  value.replace(/[\s-]/g, "").replace(/^\+62/, "0").replace(/^(\d{4})(\d{4})(\d+)$/, "$1-$2-$3");

/** Mengubah "14-09-2015" menjadi ISO; undefined bila tanggalnya tidak ada di kalender. */
export function parseTanggal(value: string) {
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value.trim());
  if (!m) return undefined;
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso ? iso : undefined;
}
