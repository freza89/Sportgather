# Prompt pembuka untuk Claude Code

Buka terminal di folder repo, masuk ke folder demo, lalu jalankan `claude`:

```bash
cd ~/"Development Sportgather"/demo
claude
```

Salin prompt di bawah ini ke Claude Code:

---

Kamu akan membangun **demo klikable SportGather** di folder ini (`demo/`). SportGather adalah sistem manajemen klub olahraga usia dini (basket, KU8–KU16) dengan 4 peran: Owner, Admin, Pelatih, Orang tua. Demo ini untuk presentasi ke klub pilot Belajar Basket Akademi dan investor. Tidak ada backend: semua data dari `mock/seed.json` dan disimulasikan di browser.

Langkah:
1. Baca `CLAUDE.md` sampai selesai, lalu semua file di `docs/` sesuai urutan yang tertulis di `CLAUDE.md`, dan lihat struktur `mock/seed.json`.
2. Jika Figma MCP tersedia, ambil screenshot 3 layar untuk kalibrasi visual: OW-04 (`5:83`), AD-03 (`7:992`), OT-03 (`10:110`) dari file `VU3u83NeNld1GHpiHLMm7S`.
3. Tulis rencana di `docs/plan.md`: struktur folder, daftar komponen dasar, daftar route (33 layar + peluncur + kuitansi), bentuk store Zustand dan daftar action, urutan milestone M1–M5 dari `docs/acceptance.md`.
4. Tulis juga pertanyaan bila ada yang ambigu. Jangan menebak keputusan bisnis; yang bertanda [BELUM FINAL] dibuat bisa diatur.
5. **Berhenti setelah rencana selesai** dan tunggu persetujuan saya sebelum menulis kode.

Aturan penting: Bahasa Indonesia di semua teks antarmuka, ikuti token di `docs/design-tokens.md` (tanpa warna lain), angka statistik dihitung dari data, setiap aksi "server" diberi jeda memuat lalu toast, dan skenario di `docs/demo-script.md` adalah prioritas utama (M2).

---

## Setelah rencana disetujui
Kirim satu per satu, cek hasilnya di browser (`npm run dev`) sebelum lanjut:

1. `Rencana oke. Kerjakan M1 (fondasi). Setelah selesai jalankan build & lint, lalu tunjukkan /dev/komponen dan ringkas hasilnya.`
2. `Lanjut M2: alur skenario demo. Setelah selesai, jalankan skenario di docs/demo-script.md langkah demi langkah dan laporkan langkah yang belum mulus.`
3. `Lanjut M3: sisa layar. Cocokkan dengan Figma per layar.`
4. `Lanjut M4: state, validasi, responsif, aksesibilitas. Bandingkan tiap layar dengan screenshot Figma dan perbaiki selisihnya.`
5. `Lanjut M5: build produksi, README, dan panduan deploy ke Vercel.`

## Perintah berguna saat revisi
- `Layar [kode] belum sama dengan Figma node [id]. Ambil screenshot Figma dan perbaiki jarak, ukuran font, dan warnanya.`
- `Tambahkan state kosong untuk layar [kode] sesuai docs/screens.md.`
- `Jalankan ulang skenario demo dari awal setelah Reset dan perbaiki error yang muncul.`
