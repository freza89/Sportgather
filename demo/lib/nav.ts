import {
  ArrowLeftRight, BarChart3, Calendar, CheckSquare, ClipboardCheck, CreditCard, Home, Layers, Megaphone,
  Package, ShieldCheck, SlidersHorizontal, Star, Trophy, User, UserCheck, Users, Volume2, Wallet, Crown,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/store/types";

export interface NavEntry {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Awalan rute yang juga menandai menu ini aktif. */
  match?: string;
  /** Halaman lain yang termasuk menu ini. */
  also?: string;
  /** Judul kelompok, tampil di atas menu pertama kelompok itu. */
  group?: string;
}

export const ROLE_META: Record<Role, { label: string; home: string; icon: LucideIcon; desc: string; enter: string }> = {
  owner: { label: "Owner", home: "/owner", icon: Crown, desc: "Pantau pemain, iuran, dan dana klub dalam satu layar.", enter: "Masuk sebagai Owner" },
  admin: { label: "Admin", home: "/admin", icon: ClipboardCheck, desc: "Kelola pemain, pelatih, jadwal, dan tagihan.", enter: "Masuk sebagai Admin" },
  coach: { label: "Pelatih", home: "/pelatih", icon: Volume2, desc: "Absensi 30 detik, tetap jalan tanpa sinyal.", enter: "Masuk sebagai Pelatih" },
  parent: { label: "Orang tua", home: "/ortu", icon: Users, desc: "RSVP latihan, bayar iuran, dan lihat rapor anak.", enter: "Masuk sebagai Orang tua" },
};

export const NAV: Record<Role, NavEntry[]> = {
  // Owner adalah super admin: semua menu admin ada di sini. Kas Klub sudah tercakup di Keuangan.
  owner: [
    { label: "Dashboard", href: "/owner", icon: Home },
    { label: "Pemain", href: "/admin/pemain", icon: Users, match: "/admin/pemain", group: "Akademi" },
    { label: "Verifikasi", href: "/admin/verifikasi", icon: UserCheck },
    { label: "Tim & KU", href: "/admin/tim", icon: Layers, match: "/admin/tim" },
    { label: "Jadwal", href: "/admin/jadwal", icon: Calendar },
    { label: "Musim & Kompetisi", href: "/admin/musim", icon: Trophy },
    { label: "Pengumuman", href: "/admin/pengumuman", icon: Megaphone },
    { label: "Fasilitas & Inventaris", href: "/admin/fasilitas", icon: Package },
    { label: "Keuangan", href: "/owner/penyaluran", icon: ArrowLeftRight, group: "Keuangan" },
    { label: "Iuran & Tagihan", href: "/admin/iuran", icon: Wallet, match: "/admin/iuran" },
    { label: "Laporan", href: "/admin/laporan", icon: BarChart3 },
    { label: "Persetujuan", href: "/owner/persetujuan", icon: CheckSquare, group: "Kelola klub" },
    { label: "Staf & Peran", href: "/owner/staf", icon: ShieldCheck, match: "/owner/staf" },
    { label: "Pengaturan Klub", href: "/owner/pengaturan", icon: SlidersHorizontal },
    { label: "Langganan", href: "/owner/langganan", icon: CreditCard },
  ],
  admin: [
    { label: "Dashboard", href: "/admin", icon: Home },
    { label: "Pemain", href: "/admin/pemain", icon: Users, match: "/admin/pemain", group: "Akademi" },
    { label: "Verifikasi", href: "/admin/verifikasi", icon: ShieldCheck },
    { label: "Pelatih", href: "/admin/pelatih", icon: Volume2, match: "/admin/pelatih" },
    { label: "Tim & KU", href: "/admin/tim", icon: Layers, match: "/admin/tim" },
    { label: "Jadwal", href: "/admin/jadwal", icon: Calendar },
    { label: "Iuran & Tagihan", href: "/admin/iuran", icon: Wallet, match: "/admin/iuran", group: "Keuangan" },
    { label: "Kas Klub", href: "/admin/kas", icon: ArrowLeftRight },
    { label: "Laporan", href: "/admin/laporan", icon: BarChart3 },
    { label: "Pengumuman", href: "/admin/pengumuman", icon: Megaphone, group: "Klub" },
    { label: "Musim & Kompetisi", href: "/admin/musim", icon: Trophy },
    { label: "Fasilitas & Inventaris", href: "/admin/fasilitas", icon: Package },
  ],
  coach: [
    { label: "Beranda", href: "/pelatih", icon: Home },
    { label: "Jadwal", href: "/pelatih/jadwal", icon: Calendar, match: "/pelatih/absensi" },
    { label: "Tim", href: "/pelatih/tim", icon: Users },
    { label: "Penilaian", href: "/pelatih/penilaian", icon: Star, match: "/pelatih/penilaian" },
    { label: "Profil", href: "/pelatih/profil", icon: User, also: "/pelatih/pesan" },
  ],
  parent: [
    { label: "Beranda", href: "/ortu", icon: Home },
    { label: "Anak", href: "/ortu/anak", icon: Users, match: "/ortu/anak", also: "/ortu/rapor" },
    { label: "Jadwal", href: "/ortu/jadwal", icon: Calendar },
    { label: "Bayar", href: "/ortu/pembayaran", icon: Wallet, match: "/ortu/bayar" },
    { label: "Profil", href: "/ortu/profil", icon: User },
  ],
};

/** trailingSlash aktif, jadi pathname perlu dirapikan sebelum dibandingkan. */
export const cleanPath = (path: string) => (path.length > 1 ? path.replace(/\/$/, "") : path);

export function isActive(entry: NavEntry, path: string) {
  return path === entry.href || path === entry.also || (!!entry.match && (path === entry.match || path.startsWith(`${entry.match}/`)));
}

/** Layar mobile tanpa navigasi bawah. */
const BARE = ["/ortu/masuk", "/ortu/daftar", "/ortu/bayar", "/ortu/kuitansi"];
export const hasBottomNav = (path: string) => /^\/(pelatih|ortu)/.test(path) && !BARE.some((b) => path.startsWith(b));
