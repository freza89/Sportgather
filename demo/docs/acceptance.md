# Milestone & checklist selesai

Kerjakan berurutan. Setelah tiap milestone: `npm run build` dan `npm run lint` lulus, lalu laporkan ringkas.

## M0 — Rencana (berhenti setelah ini)
- [ ] `docs/plan.md`: struktur folder, daftar komponen, daftar route, bentuk store, urutan kerja
- [ ] Daftar pertanyaan bila ada yang ambigu (jangan menebak keputusan bisnis)

## M1 — Fondasi
- [ ] Next.js + TS + Tailwind, `output: 'export'`, font Sora & Inter, token warna dari `design-tokens.md`
- [ ] Komponen dasar: Button, Badge, Card, StatCard, Table, Chip, Tabs, Input, Toggle, Avatar, Logo, Note, Dialog, Sheet, Toast, ProgressBar
- [ ] Shell desktop (sidebar + topbar) untuk Owner & Admin; shell mobile (bingkai 390×844 di desktop) untuk Pelatih & Orang tua
- [ ] Store Zustand + persist, dimuat dari `mock/seed.json`; `resetDemo()`
- [ ] Peluncur `/`, pengalih peran mengambang, panel demo, laci Kotak WhatsApp simulasi
- [ ] Halaman contoh komponen `/dev/komponen` (untuk cek visual)

## M2 — Alur skenario demo (prioritas)
Semua langkah di `docs/demo-script.md` bisa dijalankan dari awal sampai akhir tanpa error:
- [ ] OW-04, OW-05, OW-06
- [ ] AD-02 (ganti aturan KU + pratinjau + hitung ulang), AD-03, AD-05, AD-11
- [ ] PL-01, PL-02 (offline + sinkron)
- [ ] OT-03, OT-04, OT-05 (simulasi Midtrans), OT-06, OT-07
- [ ] Efek lintas peran: RSVP → PL-01; absensi → OW-04; bayar → AD-11 & OW-05; setujui pendaftar → AD-03 & Kotak WA

## M3 — Sisa layar
- [ ] OW-01, OW-02, OW-03, OW-07
- [ ] AD-01, AD-04, AD-06, AD-07, AD-08, AD-09, AD-10, AD-12, AD-13
- [ ] PL-03, PL-04, PL-05
- [ ] OT-01, OT-02, OT-08

## M4 — State & polesan
- [ ] Setiap layar punya state di `screens.md` (kosong via panel demo, memuat 400–800 ms, gagal, berhasil)
- [ ] Validasi form & pesan error sesuai `screens.md`
- [ ] Responsif: desktop 1280–1440, HP 360–430; layar desktop di HP menampilkan pesan "Buka di laptop untuk pengalaman terbaik" + tetap bisa digulir
- [ ] Aksesibilitas dasar: fokus terlihat, label input, kontras teks ≥ 4.5:1, tombol ≥ 40 px
- [ ] Bandingkan tiap layar dengan Figma (screenshot); perbaiki selisih jarak/warna yang terlihat

## M5 — Deploy
- [ ] `npm run build` menghasilkan `out/`
- [ ] README demo: cara jalan lokal, cara deploy (Vercel/Netlify), cara reset data
- [ ] Uji skenario demo sekali lagi di build produksi

## Definisi selesai
- Skenario 7 menit berjalan mulus 2× berturut-turut setelah Reset.
- Tidak ada error di console.
- Tidak ada warna/ukuran font di luar token.
- Semua teks berbahasa Indonesia.
