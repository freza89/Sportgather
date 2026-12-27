import type { Role } from "@/store/types";

export interface ScreenInfo {
  code: string;
  title: string;
  route: string;
  milestone: "M2" | "M3";
}

/** 33 layar + kuitansi. Rute dinamis ditulis dengan contoh ID dari seed. */
export const SCREENS: Record<Role, ScreenInfo[]> = {
  owner: [
    { code: "OW-01", title: "Daftar klub", route: "/owner/daftar", milestone: "M3" },
    { code: "OW-02", title: "Pengaturan klub", route: "/owner/pengaturan", milestone: "M3" },
    { code: "OW-03", title: "Staf & peran", route: "/owner/staf", milestone: "M3" },
    { code: "OW-04", title: "Dashboard", route: "/owner", milestone: "M2" },
    { code: "OW-05", title: "Keuangan", route: "/owner/penyaluran", milestone: "M2" },
    { code: "OW-06", title: "Persetujuan", route: "/owner/persetujuan", milestone: "M2" },
    { code: "OW-07", title: "Langganan", route: "/owner/langganan", milestone: "M3" },
  ],
  admin: [
    { code: "AD-00", title: "Dashboard admin", route: "/admin", milestone: "M3" },
    { code: "AD-01", title: "Impor data pemain", route: "/admin/pemain/impor", milestone: "M3" },
    { code: "AD-02", title: "Musim & kompetisi", route: "/admin/musim", milestone: "M2" },
    { code: "AD-03", title: "Pemain", route: "/admin/pemain", milestone: "M2" },
    { code: "AD-04", title: "Profil pemain", route: "/admin/pemain/p001", milestone: "M3" },
    { code: "AD-05", title: "Verifikasi pendaftar", route: "/admin/verifikasi", milestone: "M2" },
    { code: "AD-06", title: "Tim & KU", route: "/admin/tim", milestone: "M3" },
    { code: "AD-07", title: "Detail tim", route: "/admin/tim/t_ku12e", milestone: "M3" },
    { code: "AD-08", title: "Kenaikan KU massal", route: "/admin/tim/kenaikan-ku", milestone: "M3" },
    { code: "AD-09", title: "Jadwal", route: "/admin/jadwal", milestone: "M3" },
    { code: "AD-10", title: "Paket iuran", route: "/admin/iuran/paket", milestone: "M3" },
    { code: "AD-11", title: "Iuran & tagihan", route: "/admin/iuran", milestone: "M2" },
    { code: "AD-12", title: "Pengumuman", route: "/admin/pengumuman", milestone: "M3" },
    { code: "AD-13", title: "Laporan", route: "/admin/laporan", milestone: "M3" },
    { code: "AD-14", title: "Kas klub", route: "/admin/kas", milestone: "M3" },
    { code: "AD-15", title: "Fasilitas & inventaris", route: "/admin/fasilitas", milestone: "M3" },
    { code: "AD-16", title: "Pelatih", route: "/admin/pelatih", milestone: "M3" },
  ],
  coach: [
    { code: "PL-01", title: "Beranda pelatih", route: "/pelatih", milestone: "M2" },
    { code: "PL-02", title: "Absensi", route: "/pelatih/absensi/s2", milestone: "M2" },
    { code: "PL-03", title: "Tim saya", route: "/pelatih/tim", milestone: "M3" },
    { code: "PL-04", title: "Penilaian", route: "/pelatih/penilaian", milestone: "M3" },
    { code: "PL-05", title: "Info ke orang tua", route: "/pelatih/pesan", milestone: "M3" },
    { code: "PL-06", title: "Jadwal pelatih", route: "/pelatih/jadwal", milestone: "M3" },
    { code: "PL-07", title: "Profil pelatih", route: "/pelatih/profil", milestone: "M3" },
  ],
  parent: [
    { code: "OT-01", title: "Daftarkan anak", route: "/ortu/daftar", milestone: "M3" },
    { code: "OT-02", title: "Masuk dengan OTP", route: "/ortu/masuk", milestone: "M3" },
    { code: "OT-03", title: "Beranda orang tua", route: "/ortu", milestone: "M2" },
    { code: "OT-04", title: "Jadwal", route: "/ortu/jadwal", milestone: "M2" },
    { code: "OT-05", title: "Bayar iuran", route: "/ortu/bayar/inv001", milestone: "M2" },
    { code: "OT-06", title: "Pembayaran", route: "/ortu/pembayaran", milestone: "M2" },
    { code: "OT-07", title: "Rapor perkembangan", route: "/ortu/rapor", milestone: "M2" },
    { code: "OT-08", title: "Profil & data", route: "/ortu/profil", milestone: "M3" },
    { code: "Kuitansi", title: "Kuitansi", route: "/ortu/kuitansi/h1", milestone: "M2" },
  ],
};

export function findScreen(code: string) {
  const screen = Object.values(SCREENS).flat().find((s) => s.code === code);
  if (!screen) throw new Error(`Layar tidak dikenal: ${code}`);
  return screen;
}
