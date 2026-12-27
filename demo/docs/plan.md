# Rencana demo klikable SportGather (M0)

Status: disetujui 26 Des 2026 dengan semua rekomendasi P1–P9. Bagian 1 mencatat kondisi sebelum seed diperbaiki.
Catatan 27 Des 2026: Midtrans ditunda, iuran masuk langsung ke rekening klub. Bagian yang menyebut Midtrans, payInvoice, atau penyaluran di bawah ini tidak berlaku lagi; lihat `screens.md`.
Semua dokumen, `seed.json`, dan 3 screenshot Figma (OW-04, AD-03, OT-03) sudah dibaca.

## 1. Keputusan P1–P9 (rekomendasi dipakai)

- **P1. Tanggal "hari ini".** 8 Okt 2027 sebenarnya Jumat, bukan Selasa (10 Okt = Minggu, 11 Okt = Senin). Rekomendasi: geser "hari ini" ke **Selasa, 5 Okt 2027** dan mundurkan jadwal serta penyaluran 3 hari, sehingga latihan Kamis = 7 Okt dan pencairan Jumat = 8 Okt. Alternatif: tanggal tetap, tetapi nama hari di semua naskah berubah.
- **P2. "72 pemain berubah KU".** Rumus di `data-model.md` menghasilkan **75** pemain aktif, 4 di antaranya menjadi "Lulus akademi". Angka 72 di seed muncul karena 4 pemain itu ditahan di KU16 dan 1 pemain nonaktif ikut dihitung. Rekomendasi: ikuti rumus, tampilkan 75, dan ubah naskah. Alternatif: tahan di KU16, hasilnya 71 pemain aktif.
- **P3. Zidan tidak punya tim tujuan.** KU12 Elite 15/15 dan KU12 Development 20/20, keduanya penuh. Rekomendasi: kuota KU12 Development menjadi 24. Alternatif: Zidan disetujui tanpa tim.
- **P4. Foto Zidan berstatus "Buram".** Bolehkah tetap disetujui? Rekomendasi: boleh setelah konfirmasi, dan dokumennya tercatat "Foto belum".
- **P5. Tagihan terlambat.** Ke-12 tagihan "terlambat" jatuh tempo 10 Okt, yaitu setelah "hari ini". Rekomendasi: jatuh tempo ke-12 tagihan itu menjadi 1 Okt, sehingga 86% terbayar dan 12 terlambat tetap sesuai naskah.
- **P6. RSVP Kamis vs beranda pelatih.** Kartu utama PL-01 menampilkan sesi hari ini, jadi izin Ahmad untuk Kamis tidak mengubah angkanya. Rekomendasi: tampilkan jumlah RSVP di tiap kartu "Minggu ini"; kartu Kamis berubah dari Izin 0 ke 1.
- **P7. Kontras warna.** Teks putih di `brand-primary` hanya 3,29:1, padahal M4 meminta ≥ 4,5:1. Rekomendasi: ikuti Figma untuk tombol dan nav, catat sebagai pengecualian. Alternatif: tombol memakai `brand-primary-dark` (5,74:1), tetapi berbeda dari Figma. Teks keterangan penting memakai `text-secondary`, karena `text-muted` hanya 3,65:1. Badge danger (3,95:1) ikut pengecualian.
- **P8. Rapikan seed lain, setuju?**
  - Perpanjangan paket 1 Jan 2027 sudah lewat → 1 Jan 2028.
  - Iuran Okt Zahra tercatat QRIS dan ShopeePay sekaligus → QRIS, 1 Okt.
  - KU otomatis M. Farhan (KU16) dan Citra (KU12) salah → KU14 dan KU10 sesuai rumus.
  - Beasiswa Fikri masih menunggu persetujuan, tetapi tagihannya sudah dipotong → pindahkan permintaan ke pemain lain.
- **P9. Kenaikan KU massal.** Figma menulis 38 pemain; dengan acuan 13 Jun 2028 hasil hitungnya 75, dan contoh `promotionPreview` tidak cocok dengan data pemain. Rekomendasi: hitung dari data.

Perubahan seed dilakukan lewat `scripts/generate_seed.py`, bukan diedit manual. `demo-script.md` ikut disesuaikan.

## 2. Keputusan teknis

- Next.js App Router, TypeScript, Tailwind v4, `output: 'export'`. Proyek berdiri sendiri dengan npm di `demo/`, di luar workspace pnpm root.
- Situs statis tidak bisa membuat halaman untuk ID yang baru lahir saat demo. Solusinya: halaman `[id]` dibuat untuk semua ID seed ditambah slot cadangan (misalnya `p-baru-01` sampai `30`) yang dipakai pemain, sesi, tim, dan tagihan baru.
- Kerangka halaman mengikuti **peran aktif**, bukan URL. Saat owner mengklik batang KU12, daftar pemain terbuka dengan sidebar Owner.
- Store dimuat setelah hidrasi (skeleton dulu) agar tidak ada error hidrasi di console. "Hari ini" selalu dari `_meta.today`, bukan jam perangkat.
- KU, status play-up, dan statistik dihitung lewat selector; tidak disimpan ganda.
- Satu perubahan di luar `demo/`: tambah `demo/` ke `.prettierignore` root, karena CI menjalankan `prettier --check .` pada seluruh repo.

## 3. Struktur folder

```
demo/
  app/            layout, globals.css, page.tsx (peluncur), dev/komponen
    owner/  admin/  pelatih/  ortu/
  components/
    ui/           komponen dasar
    shell/        DesktopShell, MobileShell, Sidebar, Topbar, BottomNav
    demo/         RoleSwitcher, DemoPanel, WaDrawer, MidtransSheet, OtpDialog
    features/     potongan layar per domain (pemain, tagihan, jadwal, ...)
  lib/            constants (APP_NAME), ku, format, stats, csv, validasi, ids
  store/          index, types, selectors, actions/ per domain
  mock/  docs/  scripts/   (sudah ada)
```

## 4. Komponen dasar

- Aksi dan isian: Button, Input, Select, Textarea, Toggle, Checkbox, Radio, OtpInput, Dropzone.
- Tampilan: Logo, Avatar, Badge, Card, StatCard, Table, Chip, Tabs, Note, ProgressBar, ScoreDots, BarChart, Stepper, Pagination.
- Lapisan: Dialog, Sheet, Drawer, Menu, Tooltip, Toast (dengan Urungkan). Radix hanya untuk lapisan.
- State: Skeleton, EmptyState, ErrorState.

## 5. Route

- **Umum:** `/`, `/dev/komponen`
- **Owner (7):** `/owner/daftar` OW-01, `/owner/pengaturan` OW-02, `/owner/staf` OW-03, `/owner` OW-04, `/owner/penyaluran` OW-05, `/owner/persetujuan` OW-06, `/owner/langganan` OW-07
- **Admin (13):**
  - `/admin/pemain/impor` AD-01, `/admin/musim` AD-02, `/admin/pemain` AD-03, `/admin/pemain/[id]` AD-04, `/admin/verifikasi` AD-05
  - `/admin/tim` AD-06, `/admin/tim/[id]` AD-07, `/admin/tim/kenaikan-ku` AD-08, `/admin/jadwal` AD-09
  - `/admin/iuran/paket` AD-10, `/admin/iuran` AD-11, `/admin/pengumuman` AD-12, `/admin/laporan` AD-13
- **Pelatih (5):** `/pelatih` PL-01, `/pelatih/absensi/[sessionId]` PL-02, `/pelatih/tim` PL-03, `/pelatih/penilaian/[playerId]` PL-04, `/pelatih/pesan` PL-05
- **Orang tua (8):** `/ortu/daftar` OT-01, `/ortu/masuk` OT-02, `/ortu` OT-03, `/ortu/jadwal` OT-04, `/ortu/bayar/[invoiceId]` OT-05, `/ortu/pembayaran` OT-06, `/ortu/rapor` OT-07, `/ortu/profil` OT-08
- **Kuitansi:** `/ortu/kuitansi/[id]`
- **Tujuan tab bawah:** Absensi → sesi hari ini, Penilaian → pemain pertama, Bayar → `/ortu/pembayaran`

## 6. Store Zustand (`sportgather-demo-v1`)

- **Data dari seed:** club, staff, teams, players, guardians, registrations, competitions, sessions, rsvp, feePackages, discounts, invoices, paymentHistory, payouts, approvals, assessments, announcements.
- **Data runtime:** role, activeChildId, attendance, pendingSync, waInbox, notifications, auditLog, drafts, counters (slot ID).
- **Panel demo:** offlineMode, emptyStateDemo, startFromLogin, kuRule. State kosong hanya mengganti tampilan; data asli tidak terhapus.
- **Pola action:** jeda 400–800 ms → ubah store → toast, ditambah pesan WhatsApp dan audit log bila relevan.
- **Action demo:** setRole, setActiveChild, setOffline, toggleEmptyState, resetDemo
- **Action pemain dan KU:** setKuRule, setPrimaryCompetition, addCompetition, approveRegistration, requestRevision, rejectRegistration, submitRegistration, addPlayer, updatePlayer, importPlayers, createTeam, movePlayer, applyPromotion
- **Action jadwal:** rsvp, createSession, updateSession, cancelSession, markHoliday, saveAttendance, syncPending
- **Action uang:** payInvoice, expirePayment, recordCash, sendReminder, savePackage, toggleDiscount, changePlan
- **Action owner:** approve, reject, undoDecision, requestBankChange, addLocation, inviteStaff, updateStaff, registerClub
- **Action komunikasi dan privasi:** sendAnnouncement, saveAssessment, updateConsent, requestDataExport, requestDeletion

## 7. Urutan milestone

1. **M1 Fondasi:** setup, token, komponen dasar, dua kerangka, store, peluncur, pengalih peran, panel demo, laci WhatsApp, `/dev/komponen`. Perbaikan seed dari bagian 1 masuk di sini.
2. **M2 Alur skenario (prioritas):**
   - Urutan: OW-04 → AD-03 → AD-02 → AD-05 → OT-03/04 → PL-01/02 → OT-05/06 → AD-11 → OW-05/06 → OT-07.
   - Contoh uji: setelah iuran Ahmad dibayar, penyaluran naik dari 18 ke 19 transaksi dan bersihnya dari Rp6.241.500 ke Rp6.684.500.
3. **M3 Sisa layar:** Admin (AD-01, 04, 06–10, 12, 13), Owner (OW-01, 02, 03, 07), Pelatih (PL-03–05), Orang tua (OT-01, 02, 08). Tiap layar dicocokkan dengan node Figma-nya.
4. **M4 Polesan:** state kosong/memuat/gagal, validasi, lebar 1280–1440 dan 360–430, aksesibilitas, perbandingan 33 layar dengan Figma.
5. **M5 Rilis:** build `out/`, README, panduan Vercel, skenario dijalankan 2× berturut-turut setelah Reset di build produksi.

Tiap milestone ditutup dengan `npm run build`, `npm run lint`, pengecekan di browser, dan ringkasan. Setelah itu saya berhenti menunggu pesan Anda.
