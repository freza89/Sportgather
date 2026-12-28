# Referensi Figma

**File UI (sumber utama demo):** SportGather — Use Case
https://www.figma.com/design/VU3u83NeNld1GHpiHLMm7S
fileKey: `VU3u83NeNld1GHpiHLMm7S`

Jika Figma MCP terpasang di Claude Code: pakai `get_design_context` (fileKey + nodeId) untuk struktur & ukuran, `get_screenshot` untuk perbandingan visual. Setiap layar juga punya kartu **UX · [kode]** di sebelahnya (desktop: kanan; mobile: bawah) yang berisi aturan UX — isinya sudah dirangkum di `screens.md`.

| Halaman | Node |
|---|---|
| 00 · Use Case | papan use case `2:16` |
| 01 · Design System | `4:38` |
| 02 · Owner (Desktop) | page `4:3` |
| 03 · Admin (Desktop) | page `4:4` |
| 04 · Pelatih (Mobile) | page `4:5` |
| 05 · Orang Tua (Mobile) | page `4:6` |

| Kode | Layar | Node layar | Node kartu UX |
|---|---|---|---|
| OW-01 | Daftar klub | `5:2` | `14:506` |
| OW-02 | Profil klub, rekening & lokasi | `5:347` | `14:579` |
| OW-03 | Staf & peran | `5:531` | `14:652` |
| OW-04 | Dashboard owner | `5:83` | `14:721` |
| OW-05 | Keuangan: tab Ringkasan | `6:286` | `14:783` |
| OW-06 | Persetujuan | `6:524` | `14:845` |
| OW-07 | Langganan | `6:696` | `14:907` |
| AD-01 | Impor pemain | `7:508` | `15:1086` |
| AD-02 | Musim & kompetisi | `7:780` | `15:1162` |
| AD-03 | Daftar pemain | `7:992` | `15:1221` |
| AD-04 | Profil pemain | `7:1347` | `15:1279` |
| AD-05 | Verifikasi pendaftar | `7:1575` | `15:1336` |
| AD-06 | Tim & KU | `7:1790` | `15:1397` |
| AD-07 | Detail tim | `7:2057` | `15:1444` |
| AD-08 | Kenaikan KU massal | `8:592` | `15:1491` |
| AD-09 | Jadwal | `8:848` | `15:1550` |
| AD-10 | Paket iuran | `8:1037` | `15:1604` |
| AD-11 | Tagihan | `8:1300` | `15:1651` |
| AD-12 | Pengumuman | `8:1612` | `15:1706` |
| AD-13 | Laporan | `8:1776` | `15:1765` |
| PL-01 | Beranda pelatih | `9:7` | `16:197` |
| PL-02 | Absensi (offline) | `9:130` | `16:248` |
| PL-03 | Tim saya | `9:296` | `16:307` |
| PL-04 | Penilaian: Per sesi | `9:420` | `16:354` |
| PL-05 | Info ke orang tua | `9:578` | `16:413` |
| OT-01 | Daftarkan anak | `10:4` | `16:698` |
| OT-02 | Masuk dengan OTP | `10:62` | `16:764` |
| OT-03 | Beranda orang tua | `10:110` | `16:819` |
| OT-04 | Jadwal & RSVP | `10:224` | `16:874` |
| OT-05 | Bayar iuran | `10:346` | `16:925` |
| OT-06 | Pembayaran: tab Tagihan | `10:409` | `16:988` |
| OT-07 | Rapor perkembangan | `10:516` | `16:1032` |
| OT-08 | Profil & data | `10:614` | `16:1080` |

Tambahan 28 Des 2026 (diambil dari demo; kode berakhiran huruf berbagi kartu UX dengan layar induknya):

| Kode | Layar | Node layar | Node kartu UX |
|---|---|---|---|
| OW-05b | Keuangan: tab Transaksi | `22:10192` | `14:783` |
| OW-08 | Profil staf | `22:10917` | `28:845` |
| AD-00 | Dashboard admin | `22:5567` | `28:2543` |
| AD-14 | Kas klub | `22:6089` | `28:2623` |
| AD-15 | Fasilitas | `22:6382` | `28:2706` |
| AD-15b | Inventaris | `22:6675` | `28:2706` |
| AD-16 | Pelatih | `22:7106` | `28:2789` |
| AD-16b | Profil pelatih | `22:7366` | `28:2789` |
| PL-04b | Penilaian: Rekap bulanan | `22:2275` | `16:354` |
| PL-04c | Nilai sesi | `22:2550` | `16:354` |
| PL-06 | Jadwal pelatih | `22:2912` | `28:3204` |
| PL-07 | Profil pelatih | `22:3088` | `28:3274` |
| OT-05b | Bukti terkirim | `22:553` | `16:925` |
| OT-06b | Pembayaran: tab Riwayat | `22:711` | `16:988` |
| OT-09 | Anak saya | `22:1328` | `28:3760` |
| OT-10 | Detail anak: Informasi | `22:1415` | `28:3834` |
| OT-10b | Detail anak: Dokumen | `22:1554` | `28:3834` |

Catatan: angka di Figma adalah contoh statis; demo menghitung angka dari data, jadi boleh sedikit berbeda (mis. jumlah tagihan terlambat).
