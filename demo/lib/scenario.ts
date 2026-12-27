import type { Role } from "@/store/types";

export const SCENARIO: { time: string; role: Role; href: string; step: string }[] = [
  { time: "0:00", role: "owner", href: "/owner", step: "Baca ringkasan klub di Dashboard." },
  { time: "0:45", role: "owner", href: "/owner", step: "Klik batang KU12 untuk melihat daftar pemain, lalu kembali." },
  { time: "1:15", role: "admin", href: "/admin/musim", step: "Ganti aturan KU, lihat pratinjau pemain yang berubah, lalu Batal." },
  { time: "2:00", role: "admin", href: "/admin/verifikasi", step: "Setujui Zidan ke KU12, lalu buka kotak WhatsApp simulasi." },
  { time: "2:45", role: "parent", href: "/ortu/jadwal", step: "RSVP latihan Kamis: Izin, beserta alasannya." },
  { time: "3:15", role: "coach", href: "/pelatih", step: "Lihat izin bertambah, mulai absensi dalam mode offline, lalu sinkronkan." },
  { time: "4:15", role: "owner", href: "/owner", step: "Sesi hari ini berubah menjadi Selesai." },
  { time: "4:45", role: "parent", href: "/ortu/pembayaran", step: "Buka tagihan Ahmad, lihat rekening klub, lalu kirim bukti transfer." },
  { time: "5:30", role: "admin", href: "/admin/iuran", step: "Cek bukti transfer Ahmad sampai lunas, lalu lihat saldo di Keuangan Owner bertambah." },
  { time: "6:15", role: "owner", href: "/owner/persetujuan", step: "Bandingkan rekening lama dan baru. Jangan disetujui." },
  { time: "6:45", role: "parent", href: "/ortu/rapor", step: "Tutup dengan rapor Ahmad." },
];
