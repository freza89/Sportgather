# CLAUDE.md — SportGather Demo

Folder ini berisi **demo klikable** SportGather: aplikasi web tanpa backend yang meniru produk asli untuk presentasi ke klub pilot (Belajar Basket Akademi), calon klub, dan investor.
Baca file ini dulu, lalu `docs/` sesuai urutan di bawah.

## Tujuan demo
- Menunjukkan 33 layar dari desain Figma untuk 4 peran: **Owner**, **Admin**, **Pelatih**, **Orang tua**.
- Interaksi utama benar-benar bisa diklik, dan efeknya terlihat di peran lain (contoh: orang tua RSVP → pelatih melihatnya; orang tua bayar → admin melihat tagihan lunas → owner melihat dana menunggu penyaluran).
- Bisa dibuka di laptop (proyektor) dan di HP, dan bisa di-deploy sebagai situs statis.

## BUKAN tujuan demo
- Tidak ada backend, database, autentikasi asli, Midtrans asli, atau WhatsApp asli. Semua **disimulasikan** di browser.
- Jangan menulis kode produksi (RLS, API, webhook nyata). Demo ini terpisah dari aplikasi utama di root repo.
- Jangan memasukkan kunci API, token, atau data pribadi asli. Semua data di `mock/seed.json` fiktif.

## Stack (wajib)
- Next.js (App Router) + TypeScript, **static export** (`output: 'export'`), siap deploy ke Vercel/Netlify.
- Tailwind CSS dengan token dari `docs/design-tokens.md` (jangan pakai warna di luar token).
- Font: **Sora** (judul, angka) dan **Inter** (body) lewat `next/font/google`.
- Ikon: `lucide-react` (padanan ikon Figma ada di design-tokens.md).
- State: Zustand + `persist` ke `localStorage` (key `sportgather-demo-v1`), diinisialisasi dari `mock/seed.json`.
- Tanpa library UI berat. Boleh Radix primitives untuk dialog/sheet/toast bila perlu.
- Bahasa antarmuka: **Bahasa Indonesia**. Format uang `Rp450.000`, tanggal `Kam, 7 Okt 2027`.

## Aturan kerja
1. **Rencanakan dulu.** Baca semua dokumen, tulis rencana di `docs/plan.md` (struktur folder, komponen, urutan milestone), lalu **berhenti dan tunggu persetujuan**.
2. Kerjakan per milestone (lihat `docs/acceptance.md`). Setelah tiap milestone: jalankan `npm run build` dan `npm run lint`, perbaiki error, lalu ringkas apa yang selesai.
3. Ikuti Figma setepat mungkin (layout, jarak, warna, teks). Jika Figma MCP tersedia, gunakan `get_design_context` / `get_screenshot` dengan node ID di `docs/figma.md`. Jika tidak, ikuti `docs/screens.md`.
4. Angka di layar (statistik, total) **dihitung dari data** di store, bukan ditulis mati, supaya berubah saat demo dijalankan. Teks contoh di Figma boleh berbeda sedikit dari hasil hitungan.
5. Semua aksi yang di produk asli memanggil server: beri jeda 400–800 ms (state *memuat*), lalu ubah store dan tampilkan toast.
6. Setiap layar harus punya state yang tertulis di `docs/screens.md` (kosong, memuat, gagal, berhasil) bila relevan. State kosong bisa dilihat lewat panel demo (lihat di bawah).
7. Jangan menebak keputusan bisnis yang belum final. Yang masih terbuka ditandai **[BELUM FINAL]** di dokumen. Implementasikan sebagai pengaturan yang bisa diubah.

## Fitur khusus demo (wajib)
- **Halaman peluncur `/`**: pilih peran (4 kartu), tombol *Reset data demo*, tautan *Skenario demo*.
- **Pengalih peran mengambang** di pojok kanan bawah di semua halaman: ganti peran tanpa kembali ke `/`.
- **Panel demo** (ikon ⚙ di pengalih peran): reset data, toggle *Mode offline* (untuk absensi pelatih), toggle *Tampilkan state kosong* (klub baru), pilihan aturan KU.
- **Kotak WhatsApp simulasi**: setiap "kirim WhatsApp" (undangan, OTP, pengingat, pengumuman, kuitansi) masuk ke laci *WhatsApp (simulasi)* yang bisa dibuka dari pengalih peran. Ini untuk menunjukkan apa yang diterima orang tua.
- **Simulasi Midtrans**: layar bayar membuka sheet pembayaran tiruan (QRIS / VA / e-wallet) dengan tombol *Simulasikan pembayaran berhasil* dan *Simulasikan kedaluwarsa*. Saat berhasil: tagihan → lunas, riwayat + kuitansi bertambah, penyaluran "menunggu" bertambah (bruto – biaya Midtrans 1% – fee platform Rp2.500 per transaksi, angka contoh).
- Layar mobile (Pelatih & Orang tua) di desktop tampil di tengah dalam bingkai HP 390×844; di HP asli tampil penuh layar.

## Urutan membaca
1. `docs/design-tokens.md` — warna, tipografi, radius, komponen dasar, ikon
2. `docs/screens.md` — 33 layar: route, isi, interaksi, aturan UX, state
3. `docs/data-model.md` — bentuk data di `mock/seed.json` dan aturan turunan (KU, statistik)
4. `docs/demo-script.md` — skenario presentasi 7 menit (prioritaskan alur di sini)
5. `docs/acceptance.md` — milestone dan checklist selesai
6. `docs/figma.md` — tautan file dan node ID tiap layar

## Keputusan yang sudah final (jangan diubah)
- Olahraga awal basket; kelompok umur KU8–KU16 (genap), klub pilot Belajar Basket Akademi, Bandung.
- Satu akun Midtrans milik platform; dana ke klub via **Transaction Split** (utama), **Midtrans Iris** (cadangan).
- Tanggal acuan KU mengikuti tanggal kompetisi (satu kompetisi ditandai acuan utama).
- Orang tua masuk dengan OTP WhatsApp, satu akun untuk semua anak.
- Aplikasi web PWA. Nama aplikasi: **SportGather**.

## [BELUM FINAL]
- **Aturan KU**: `MAX_N` (KU-N = usia ≤ N di tanggal acuan) atau `UNDER_N` (usia < N). Default demo `MAX_N` karena cocok dengan contoh pemain di Figma. Harus bisa diganti di layar Musim & kompetisi dan menghitung ulang KU semua pemain (tampilkan pratinjau "X pemain berubah KU").
- Nama brand di website adalah "SportAcademy"; demo memakai "SportGather". Simpan nama aplikasi di satu konstanta (`APP_NAME`).
- Angka biaya (fee platform, tarif Midtrans, harga paket) hanya contoh.
