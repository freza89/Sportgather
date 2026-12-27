/** Nama brand belum final: ubah hanya di sini. */
export const APP_NAME = "SportGather";
export const STORAGE_KEY = "sportgather-demo-v1";
export const KU_LIST = [8, 10, 12, 14, 16] as const;
/** Angka biaya contoh [BELUM FINAL]. */
export const MIDTRANS_FEE_RATE = 0.01;
export const PLATFORM_FEE = 2500;
/** Biaya sekali pencairan sebelum jadwal. */
export const WITHDRAW_FEE = 5000;
export const PLANS = [
  { name: "Starter", price: 299_000, maxAthletes: 30, maxCoaches: 2, features: ["Hingga 30 atlet", "2 pelatih", "Analitik dasar", "Portal orang tua"] },
  { name: "Pro", price: 699_000, maxAthletes: 150, maxCoaches: 10, features: ["Hingga 150 atlet", "10 pelatih", "Analitik lanjutan", "Kelola pembayaran", "Dukungan prioritas"] },
  { name: "Elite", price: null, maxAthletes: Infinity, maxCoaches: Infinity, features: ["Atlet & pelatih tanpa batas", "Multi-cabang", "Akses API", "Manajer khusus"] },
] as const;
/** Acuan musim berikutnya untuk kenaikan KU massal (AD-08). */
export const NEXT_ACUAN = "2028-06-13";
/** Kode OTP di layar masuk orang tua. */
export const DEMO_OTP = "482913";
/** Jumlah halaman cadangan untuk data yang dibuat saat demo (static export). */
export const RESERVED_SLOTS = 60;
