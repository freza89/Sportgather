# Design tokens — SportGather

Sumber: Figma "SportGather — Use Case", halaman **01 · Design System** (node `4:38`). Brand diambil dari https://beta.sportgatherhub.my.id/.

## Warna

| Token | Hex | Dipakai untuk |
|---|---|---|
| `brand-primary` | `#23A136` | Tombol utama, nav aktif, aksen, progress |
| `brand-primary-dark` | `#17742A` | Teks link, tab aktif, ikon di atas tint |
| `brand-tint` | `#E9F6EB` | Latar ikon, item terpilih, badge hijau |
| `brand-cream` | `#FEEBCC` | Badge "Brand" (mis. Acuan utama, Elite) |
| `brand-cream-ink` | `#7A4A0A` | Teks di atas cream |
| `navy-900` | `#0B121A` | Sidebar desktop, kartu hero gelap, chip aktif |
| `navy-700` | `#1B2632` | Kotak di atas navy-900 (club switcher, statistik hero) |
| `navy-muted` | `#9AA4AE` | Teks/ikon sekunder di atas navy |
| `bg-canvas` | `#F6F8F7` | Latar halaman |
| `bg-surface` | `#FFFFFF` | Kartu, tabel, topbar |
| `border` | `#EBEDEF` | Garis kartu, tabel, input |
| `text-primary` | `#0B121A` | Teks utama |
| `text-secondary` | `#4F5A66` | Teks pendukung |
| `text-muted` | `#7D8791` | Placeholder, keterangan |
| `text-inverse` | `#FCFCFC` | Teks di atas gelap/hijau |
| `success` / `success-bg` | `#15803D` / `#DCFCE7` | Lunas, aktif, terverifikasi |
| `warning` / `warning-bg` | `#B45309` / `#FEF3C7` | Menunggu, perlu tindakan, offline |
| `danger` / `danger-bg` | `#DC2626` / `#FEE2E2` | Terlambat, tolak, medis, libur |
| `info` / `info-bg` | `#1D4ED8` / `#DBEAFE` | Info, play-up, baru |

```css
/* app/globals.css (Tailwind v4) */
@theme {
  --color-brand: #23A136; --color-brand-dark: #17742A; --color-brand-tint: #E9F6EB;
  --color-cream: #FEEBCC; --color-cream-ink: #7A4A0A;
  --color-navy-900: #0B121A; --color-navy-700: #1B2632; --color-navy-muted: #9AA4AE;
  --color-canvas: #F6F8F7; --color-surface: #FFFFFF; --color-line: #EBEDEF;
  --color-ink: #0B121A; --color-ink-2: #4F5A66; --color-ink-3: #7D8791; --color-ink-inv: #FCFCFC;
  --color-success: #15803D; --color-success-bg: #DCFCE7;
  --color-warning: #B45309; --color-warning-bg: #FEF3C7;
  --color-danger: #DC2626;  --color-danger-bg: #FEE2E2;
  --color-info: #1D4ED8;    --color-info-bg: #DBEAFE;
  --font-display: var(--font-sora); --font-sans: var(--font-inter);
  --radius-card: 18px; --radius-control: 12px;
}
```

## Tipografi

| Style | Font | Ukuran / line-height | Bobot |
|---|---|---|---|
| Display/28 | Sora | 28 / 36 (hero login 40/50) | Bold |
| Heading/H1 | Sora | 22 / 30 | Bold |
| Heading/H2 | Sora | 18 / 26 | SemiBold |
| Heading/H3 | Sora | 16 / 24 | SemiBold |
| Number/Stat | Sora | 28 / 34 | Bold |
| Body/Regular | Inter | 14 / 20 | Regular |
| Body/Medium | Inter | 14 / 20 | Medium |
| Body/Small | Inter | 13 / 18 | Regular |
| Caption/Medium | Inter | 12 / 16 | Medium |
| Caption/Bold | Inter | 12 / 16 | SemiBold |
| Label/Button | Inter | 14 / 20 | SemiBold |

## Radius, jarak, bayangan
- Kartu 18 px, tombol/input 12 px, kotak ikon 10 px, chip/badge pill 999 px.
- Kartu: latar putih, border 1 px `border`, **tanpa bayangan**.
- Desktop: lebar 1440, sidebar 248, topbar 68, padding konten 28/32/40/32, gap antar blok 24, gap dalam kartu 14, padding kartu 20.
- Mobile: 390×844, status bar + app bar, padding konten 16, gap 14, bottom nav tinggi ±70 dengan 5 tab.

## Komponen dasar (buat sekali, pakai di semua layar)
| Komponen | Varian / props |
|---|---|
| `Button` | `primary` (hijau), `secondary` (putih + border), `ghost` (teks hijau), `dark` (navy), `danger` (latar danger-bg, teks danger). Tinggi 40, radius 12, Label/Button |
| `Badge` | `success`, `warning`, `danger`, `info`, `neutral` (abu), `brand` (cream), `green` (brand-tint + brand-dark). Caption/Bold, pill |
| `NavItem` (sidebar) | default (ikon + teks navy-muted), active (latar brand, teks putih), radius 12, tinggi 40 |
| `TabItem` (bottom nav) | ikon 22 + label Caption; aktif = brand |
| `Input` | label Caption/Bold text-secondary di atas, field radius 12 border, tinggi 44 |
| `Avatar` | lingkaran brand-tint, inisial brand-dark Caption/Bold; ukuran 28–72 |
| `Logo` | kotak hijau radius 10 berisi ikon trofi putih + "SportGather" Sora Bold 19; varian light/dark |
| `Card`, `StatCard`, `Table`, `Chip` (filter, aktif = navy-900), `Note` (latar status-bg + ikon + teks status), `Toggle`, `Tabs` (garis bawah 2 px brand pada aktif), `ScoreDots`, `ProgressBar`, `Sheet` (mobile bottom sheet), `Dialog`, `Toast` |

## Ikon (Figma → lucide-react)
home→`Home`, calendar→`Calendar`, wallet→`Wallet`, users→`Users`, bell→`Bell`, chart→`BarChart3`, sliders→`SlidersHorizontal`, check→`Check`, plus→`Plus`, chevron→`ChevronRight`, back→`ChevronLeft`, file→`FileText`, megaphone→`Megaphone`, clipboard→`ClipboardCheck`, star→`Star`, search→`Search`, download→`Download`, upload→`Upload`, trophy→`Trophy`, logout→`LogOut`, message→`MessageSquare`, x→`X`, shield→`ShieldCheck`, clock→`Clock`, pin→`MapPin`, transfer→`ArrowLeftRight`, layers→`Layers`, user→`User`, building→`Landmark`, filter→`Filter`, more→`MoreHorizontal`, wifioff→`WifiOff`, qr→`QrCode`, crown→`Crown`, whistle→`Volume2`, approve→`CheckSquare`, card→`CreditCard`.
Ukuran 18–22, stroke 1.75.

## Navigasi per peran
- **Owner (sidebar, super admin)**: Dashboard; Akademi: Pemain, Verifikasi, Tim & KU, Jadwal, Musim & Kompetisi, Pengumuman, Fasilitas & Inventaris; Keuangan: Keuangan, Iuran & Tagihan, Laporan; Kelola klub: Persetujuan, Staf & Peran, Pengaturan Klub, Langganan. Baris 32 px; menu bisa digeser di layar pendek.
- **Admin (sidebar)**: Dashboard; Akademi: Pemain, Verifikasi, Pelatih, Tim & KU, Jadwal; Keuangan: Iuran & Tagihan, Kas Klub, Laporan; Klub: Pengumuman, Musim & Kompetisi, Fasilitas & Inventaris (juga di menu owner). Lebih dari 9 menu: tinggi baris 32 px bila layar pendek.
- **Pelatih (bottom nav)**: Beranda, Jadwal, Tim, Penilaian, Profil (Absensi dibuka dari Beranda/Jadwal, Pesan dari Beranda/Profil).
- **Orang tua (bottom nav)**: Beranda, Anak, Jadwal, Bayar, Profil.
- Sidebar: logo (dark) → club switcher (avatar BB, "Belajar Basket Akademi", "Owner · Musim 2027") → nav → profil + logout di bawah.
- Topbar desktop: kotak cari 380 px (placeholder "Cari pemain, tim, atau tagihan…"), lonceng, avatar.
