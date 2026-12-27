# Spesifikasi layar — 33 layar

Format tiap layar: **Route · Figma node** → *Isi* (apa yang tampil, urut dari atas) → *Interaksi demo* (apa yang benar-benar bekerja) → *Aturan UX* → *State*.
Semua data dari store (`mock/seed.json`). "Hari ini" demo = **Selasa, 5 Okt 2027**. Pengguna demo: Owner *Rizky Ramadhan*, Admin *Dewi Lestari*, Pelatih *Coach Andi* (KU12 Elite & KU12 Development), Orang tua *Bu Rina Marlina* (anak: Ahmad Fauzan KU12 Elite, Zahra Fauziah KU8).

Konvensi: ⟶ = navigasi, ⚡ = mengubah store, 💬 = menambah pesan ke Kotak WhatsApp simulasi, ⏳ = jeda memuat 400–800 ms.

---

## 0. Peluncur demo
**Route** `/`
- *Isi*: logo, judul "Demo SportGather", subjudul "Sistem manajemen klub basket KU8–KU16". 4 kartu peran (ikon, nama, satu kalimat, tombol "Masuk sebagai …"): Owner klub, Admin, Pelatih, Orang tua. Di bawah: "Reset data demo", "Lihat skenario demo" (menampilkan `docs/demo-script.md` versi ringkas di dialog), dan "Mulai dari pendaftaran klub" ⟶ OW-01.
- *Interaksi*: pilih peran ⟶ halaman beranda peran (`/owner`, `/admin`, `/pelatih`, `/ortu`). Orang tua bisa diarahkan via `/ortu/masuk` jika panel demo "Mulai dari login" aktif.

---

## OWNER (desktop)

### OW-01 · Daftar klub
**Route** `/owner/daftar` · node `5:2`
- *Isi*: layout dua kolom tanpa sidebar. Kiri (560 px, navy-900): logo dark, eyebrow "UNTUK OWNER KLUB" (hijau), judul 40/50 "Bangun calon juara dengan data, bukan asumsi", 3 poin bercentang (KU otomatis dari tanggal kompetisi; iuran tertagih otomatis lewat QRIS & VA; orang tua melihat progres anak), footer © 2026. Kanan: kartu form 560 px — stepper chip "1 Profil klub · 2 Lokasi latihan · 3 Rekening", judul "Daftarkan klub Anda", input Nama klub, Olahraga, Kota, Nomor WhatsApp owner, area unggah logo (dashed), tombol "Lanjut ke lokasi latihan", "Sudah punya akun? Masuk".
- *Interaksi demo*: 3 langkah benar-benar berpindah (langkah 2: daftar lokasi + tambah; langkah 3: bank, nomor, nama pemilik + tombol "Lewati dulu"). Setelah langkah 3 → dialog OTP (kode apa saja 6 digit) 💬 → ⟶ `/owner` dengan checklist setup bila panel demo "state kosong" aktif.
- *Aturan UX*: tombol Lanjut aktif hanya bila field wajib valid; WA divalidasi saat blur (08…/+62…); logo PNG/JPG ≤ 2 MB; draft tersimpan otomatis; rekening boleh dilewati (penagihan online belum aktif).
- *State*: memuat (spinner di tombol), gagal (error per field), berhasil (chip langkah tercentang). Kasus: nama klub sama di kota sama → peringatan non-blokir.

### OW-02 · Rekening & lokasi latihan
**Route** `/owner/pengaturan` · node `5:347`
- *Isi*: header "Pengaturan klub" + tombol "Simpan perubahan" (nonaktif bila tidak ada perubahan). Tabs: Profil klub / **Rekening penerimaan** / Lokasi latihan. Tab Rekening: kartu Rekening (badge Terverifikasi, kotak BCA •••• 4821 a.n. Belajar Basket Akademi, input bank/nomor tersamar/nama, Note warning "Ganti rekening butuh persetujuan owner…", tombol "Ajukan ganti rekening"). Tab Lokasi: daftar lokasi + Tambah lokasi (tidak lagi dobel di tab Rekening).
- *Tab Profil klub* (dilengkapi 27 Des 2026, jadi tab awal): tampilan baca + tombol "Edit profil" ⟶ formulir (Batal / Simpan perubahan): logo (JPG/PNG, dimuat utuh dengan latar putih), deskripsi, alamat, WhatsApp, email, Instagram, website, jam layanan; isian kosong ditandai "Profil klub belum lengkap". Logo tampil di menu samping, pendaftaran anak, laporan/kuitansi PDF, dan Profil orang tua → Tentang klub.
- *Penanggung jawab & dokumen klub* (+): nama, jabatan, WhatsApp, email; dokumen opsional (nama file, nomor, berlaku sampai) dengan unggah/lihat/ubah/hapus, daftar jenisnya **[BELUM FINAL]** di `lib/docs.ts`. Hanya terlihat owner.
- *Interaksi demo*: "Ajukan ganti rekening" → dialog form (bank, nomor, nama) → OTP → ⚡ buat approval `bank_change` baru (atau perbarui ap1) dan catatan "menunggu keputusan"; rekening lama tetap dipakai sampai disetujui. Tambah lokasi → dialog → ⚡ lokasi baru.
- *Aturan UX*: nomor rekening tersamar untuk staf (4 digit terakhir), utuh hanya di layar bayar orang tua; lokasi yang dipakai jadwal tidak bisa dihapus (hanya nonaktif); keluar dengan perubahan belum disimpan → dialog konfirmasi.
- *State*: kosong (kartu ajakan tambah rekening), memuat (skeleton), gagal ("Nama pemilik tidak cocok").

### Hak owner
Owner adalah **super admin** (keputusan owner produk, 27 Des 2026): menu owner memuat semua menu admin, dan semua data bisa diubah. Play-down dan beasiswa yang dibuat owner langsung berlaku (tetap tercatat di Persetujuan → Disetujui); ganti rekening tetap lewat OTP dan Persetujuan. Audit log mencatat nama yang benar-benar melakukan aksi.

### OW-03 · Staf & peran
**Route** `/owner/staf` · node `5:531`
- *Isi*: header "Staf & peran", sub "6 staf · undangan dikirim lewat WhatsApp", tombol "Undang staf". Tabel (Nama+WA, Peran badge, Tim, Status, ⋯) dan panel kanan 380 px "Hak akses per peran" (Owner/Admin/Pelatih) + Note info dokumen anak & audit log.
- *Interaksi demo*: Undang staf → dialog (nama, WA, peran, tim jika pelatih) ⏳ ⚡ baris baru status "Undangan terkirim" 💬. Menu ⋯: lihat profil, ubah peran, nonaktifkan, kirim ulang undangan.
- *Profil staf* (tambahan, belum ada di Figma) `/owner/staf/profil/?id=`: klik nama → data pribadi, kontak & kontak darurat; khusus pelatih juga keahlian, lisensi (unggah foto/PDF maks. 5 MB, lihat, perbarui; peringatan ≤ 60 hari sebelum habis), tim yang dilatih, jadwal mengajar minggu ini. "Edit profil" ⏳ ⚡ tersimpan + audit log. Isian kosong ditandai "Profil belum lengkap". Dikelola Owner; akses Admin **[BELUM FINAL]**.
- *Aturan UX*: owner terakhir tidak bisa menonaktifkan diri; pelatih wajib pilih tim; undangan berlaku 7 hari.
- *State*: kosong (hanya owner → ajakan undang), undangan kedaluwarsa (badge abu + Kirim ulang), berhasil (toast "Undangan terkirim ke 08xx").

### OW-04 · Dashboard owner
**Route** `/owner` · node `5:83`
- *Isi*: header "Selamat pagi, Rizky", sub "Ringkasan Belajar Basket Akademi · Oktober 2027", tombol "Unduh laporan" & "Lihat keuangan". 4 StatCard: Pemain aktif, Kehadiran 30 hari, Iuran Oktober terbayar (% + Rp terbayar dari total), Tagihan terlambat (jumlah + Rp). Baris 2: kartu grafik batang "Pemain aktif per KU" (KU8–KU16, batang KU terbanyak hijau, lainnya navy-700, badge "Acuan: Liga Pelajar 14 Jun 2027") dan kartu "Perlu persetujuan & perhatian Anda" (4 item: persetujuan, bukti transfer, tagihan terlambat, pemakaian paket). Tabel "Sesi hari ini" (waktu, tim, pelatih, lokasi, RSVP, status absensi).
- *Interaksi demo*: semua angka dihitung dari store. Klik stat/item ⟶ layar terkait. Status sesi berubah jadi "Selesai · 13 hadir" setelah pelatih menyimpan absensi.
- *Aturan UX*: urutan "perlu tindakan" = persetujuan → bukti transfer → terlambat → kuota; klik batang KU ⟶ daftar pemain terfilter.
- *Tambahan* (dari referensi dashboard owner, 27 Des 2026): bagian "Keuangan klub" dengan pemilih bulan (uang masuk, uang keluar, selisih + margin, saldo, grafik 6 bulan, rincian uang masuk per kategori ⟶ transaksi terfilter); "Performa tim" (pemain/kuota, kehadiran, iuran terbayar); "Pemain & pendaftar"; "Aktivitas terbaru". Bulan berjalan belum lengkap, jadi tidak diberi persentase naik/turun. Tidak dipakai dari referensi: cairkan dana (iuran langsung ke rekening klub), olahraga lain, anggaran, marketing, sponsorship, honor & pengajuan pengeluaran **[BELUM FINAL]**.
- *State*: kosong (klub baru → checklist setup 4 langkah menggantikan grafik), memuat (skeleton per kartu), gagal per kartu ("Muat ulang").

### OW-05 · Keuangan
**Route** `/owner/penyaluran` · node `6:286` (Figma baru mencakup tab Penyaluran)
Figma masih menggambarkan penyaluran Midtrans; sejak 27 Des 2026 iuran masuk langsung ke rekening klub, jadi tab Penyaluran dihapus.
- *Tab Ringkasan*: saldo klub (saldo awal + masuk - keluar; saldo awal bisa diatur), rekening penerimaan, bukti transfer yang perlu dicek (belum masuk saldo); uang masuk, uang keluar, selisih; grafik 6 bulan (klik bulan ⟶ rincian); rincian per kategori (klik ⟶ transaksi terfilter); 5 transaksi terbaru.
- *Tab Transaksi*: buku kas per bulan, filter masuk/keluar & kategori, unduh, catat/ubah/hapus (Urungkan 5 detik). Iuran dihitung otomatis dari tagihan lunas, tidak bisa diubah.
- *Bukti*: wajib diunggah saat mencatat atau mengubah pemasukan/pengeluaran (JPG/PNG/PDF, maks. 5 MB); kolom Bukti: Lihat / Lengkapi. Iuran otomatis buktinya ada di tagihan pemain.
- *Unduh laporan*: pilih rentang bulan → Excel atau PDF berisi saldo awal, rincian masuk & keluar per kategori, selisih, saldo akhir, dan daftar transaksi.
- *Kategori dan angka pengeluaran* **[BELUM FINAL]**: daftar kategori di `lib/finance.ts`.
- *State*: kosong ("Belum ada uang masuk atau keluar").

### OW-06 · Persetujuan
**Route** `/owner/persetujuan` · node `6:524`
- *Isi*: chip Menunggu (n) / Disetujui / Ditolak. Kiri 420 px daftar permintaan (ikon, judul, pengaju · waktu, badge jenis; terpilih border hijau 2 px). Kanan kartu detail: judul, pengaju+waktu, badge Menunggu, dua kotak perbandingan (Rekening saat ini vs Rekening baru), Alasan, Note warning "orang tua langsung melihat rekening baru…", tombol Tolak (danger) & "Setujui ganti rekening".
- *Interaksi demo*: detail berbeda per jenis (rekening = perbandingan; play-down = KU asal → tujuan; beasiswa = potongan & periode). Setujui rekening → OTP → ⚡ rekening baru langsung tampil di layar bayar orang tua. Tolak → wajib alasan. Toast + Urungkan 5 detik (kecuali rekening). Pengaju menerima notifikasi.
- *State*: kosong ("Tidak ada permintaan menunggu" + ilustrasi centang).

### OW-07 · Langganan
**Route** `/owner/langganan` · node `6:696`
- *Isi*: 3 kartu atas: hero navy paket aktif "Pro · Rp699.000 / bulan · Hingga 150 atlet · 10 pelatih · perpanjang 1 Jan 2027"; Pemakaian (atlet x/150 progress, warna warning bila ≥ 90%; pelatih x/10; Note "Atlet hampir mencapai batas paket Pro"); Metode pembayaran (VA BCA). "Pilih paket": Starter Rp299.000, Pro Rp699.000 (border hijau, badge Paket Anda), Elite Custom — daftar fitur bercentang + tombol.
- *Interaksi demo*: pilih paket → dialog ringkasan prorata → "Bayar" → simulasi sukses ⚡ paket berubah. Elite → dialog form kontak.
- *Aturan UX*: downgrade diblok bila pemain > batas; batas penuh → tambah pemain baru diblok.

---

## ADMIN (desktop)

### AD-00 · Dashboard admin
**Route** `/admin` · belum ada di Figma (dari referensi dashboard admin, 27 Des 2026)
- *Isi*: 4 angka (pemain aktif, iuran diterima, tagihan terlambat, jadwal hari ini); "Tugas hari ini" (bukti transfer, pendaftar, dokumen pemain, tagihan terlambat, tagihan jatuh tempo ≤ 7 hari, fasilitas diperbaiki, stok menipis; hanya yang ada isinya) ⟶ halaman terfilter; jadwal hari ini + RSVP + status absensi; pembayaran terbaru; iuran diterima 6 bulan; status iuran (lunas/menunggu/terlambat); pengumuman terbaru.
- *Tidak dipakai dari referensi*: pencairan dana (iuran langsung ke rekening klub), tunggakan bulan lalu (datanya belum ada).
- *State*: kosong (ajakan impor pemain), semua tugas selesai ("Semua beres").

### AD-01 · Impor pemain
**Route** `/admin/pemain/impor` · node `7:508`
- *Isi*: header "Impor data pemain" + "Unduh template". Stepper 3 chip (1 Unggah file, 2 Cocokkan kolom, 3 Tinjau & impor). Kiri: kartu file (data_pemain_BBA_2027.xlsx · 148 baris · 9 kolom dicocokkan, "Ganti file"), 3 StatCard (Siap 139, Perlu diperbaiki 6, Duplikat 3), tabel tinjauan (Baris, Nama, Tgl lahir, KU, Status badge). Kanan 360 px "Setelah impor" (3 poin + tombol "Impor 139 pemain" & "Unduh 9 baris bermasalah").
- *Interaksi demo*: langkah 1 dropzone (file apa pun diterima, pakai `importPreview` dari seed) → langkah 2 tabel pemetaan kolom (dropdown terisi otomatis) → langkah 3 seperti Figma. Baris bermasalah bisa diedit inline. Impor ⏳ progress bar → toast "139 pemain ditambahkan" (cukup tambahkan beberapa pemain contoh ke store) + opsi kirim undangan 💬.
- *Aturan UX*: maks 1.000 baris/5 MB; duplikat = nama + tgl lahir; bisa diurungkan 24 jam.

### AD-02 · Musim & kompetisi
**Route** `/admin/musim` · node `7:780`
- *Isi*: kartu navy "Musim aktif · Musim 2027 · 1 Jan – 20 Des 2027 · 7 tim · 142 pemain" + "Atur musim"; kartu "Aturan perhitungan KU" dengan dua pilihan (KU-N = maksimal N tahun / KU-N = di bawah N tahun) dan Note info. Tabel kompetisi (Kompetisi, Penyelenggara, Tanggal acuan KU, KU diikuti, Tim terdaftar, Status: Acuan utama/Pendaftaran/Selesai). Tombol "Tambah kompetisi".
- *Interaksi demo (penting untuk demo)*: memilih aturan KU lain → dialog pratinjau "75 pemain berubah KU" (hitung dari data, tampilkan 5 contoh) → Simpan ⚡ hitung ulang KU semua pemain. Menandai kompetisi lain sebagai acuan utama → pratinjau yang sama. **[BELUM FINAL]** default `MAX_N`.
- *State*: kosong (ajakan tambah kompetisi; banner di halaman Pemain).

### AD-03 · Daftar pemain
**Route** `/admin/pemain` · node `7:992`
- *Isi*: header "Pemain", sub "142 pemain aktif · Musim 2027", tombol "Impor Excel" ⟶ AD-01 & "Tambah pemain". Chip filter: Semua (n), KU8…KU16, Dokumen belum lengkap. Tabel: Pemain (avatar, nama, "Orang tua terhubung"), Usia di tgl acuan, KU (badge green), Tim, Dokumen (badge), Iuran Okt (badge), chevron. Paginasi 25/halaman.
- *Interaksi demo*: cari (nama pemain, nama orang tua, WA), filter gabungan, urut kolom, pilih banyak → aksi massal (kirim pesan 💬, pindah tim). Klik baris ⟶ AD-04.
- *State*: kosong (dua tombol besar), hasil cari kosong (+ Reset filter), memuat (skeleton baris).

### AD-04 · Profil pemain
**Route** `/admin/pemain/[id]` · node `7:1347` (contoh: Ahmad Fauzan)
- *Isi*: header nama + "KU12 Elite · bergabung …", tombol "Edit data" & "Kirim pesan ke orang tua". Kartu header (avatar 72, nama, badge KU/posisi/nomor/dokumen, 3 angka: Kehadiran 30 hr, Rata-rata skill, Iuran). Tabs: Ringkasan / Kehadiran / Penilaian skill / Iuran / Dokumen. Tab Ringkasan: 3 kartu (Data pemain; Orang tua & kontak darurat + Note medis merah; Penilaian terakhir dengan titik skor dan kutipan pelatih).
- *Interaksi demo*: semua tab terisi (kehadiran = kalender bulan dengan titik; iuran = daftar tagihan; dokumen = daftar dengan viewer gambar placeholder). Edit tgl lahir → konfirmasi hitung ulang KU.
- *Aturan UX*: tab Dokumen hanya owner/admin, akses dicatat; data kurang → banner kuning.

### AD-05 · Verifikasi pendaftar
**Route** `/admin/verifikasi` · node `7:1575`
- *Isi*: chip Menunggu / Perlu revisi / Disetujui. Kiri 380 px antrean (avatar, nama, "Daftar via link · 2 jam lalu", badge Baru). Kanan detail: nama + badge "KU otomatis: KU12", dua kolom FORMULIR (kv) & DOKUMEN (3 baris dengan badge cek), Note info audit log, tombol "Minta revisi foto" & "Setujui & masukkan ke KU12".
- *Interaksi demo*: Setujui → pilih tim (dropdown tim KU yang sesuai, tim penuh ditandai) ⏳ ⚡ pemain baru + tagihan pendaftaran 💬 orang tua. Minta revisi → pilih dokumen + catatan 💬. Tolak → alasan.
- *State*: kosong ("Semua pendaftar sudah diverifikasi").

### AD-06 · Tim & KU
**Route** `/admin/tim` · node `7:1790`
- *Isi*: header + "Kenaikan KU" ⟶ AD-08, "Buat tim". Grid kartu tim (345 px, wrap): badge KU, badge level (Elite = cream), nama tim, pelatih, Pemain x/kuota, Kehadiran 30 hr, Note warning bila penuh.
- *Interaksi demo*: klik kartu ⟶ AD-07; Buat tim → dialog ⚡.
- *State*: kosong (ajakan + saran tim otomatis per KU).

### AD-07 · Detail tim
**Route** `/admin/tim/[id]` · node `7:2057` (contoh: KU12 Elite)
- *Isi*: header nama tim, sub "Coach Andi · Sel & Kam 16.00 · GOR Pajajaran", tombol "Tambah pemain" & "Jadwalkan sesi". 4 StatCard (Pemain x/kuota, Kehadiran, Play-up, Sesi bulan ini). Tabel pemain (nama, No., Posisi, Usia, Status KU badge: Sesuai KU / Play-up dari KU10, Hadir %). Note warning aturan play-down.
- *Interaksi demo*: Tambah pemain → pencarian; pemain KU lebih muda = play-up langsung; KU lebih tua = play-down → ⚡ buat approval untuk owner. Kuota penuh → tombol nonaktif + tooltip.

### AD-08 · Kenaikan KU massal
**Route** `/admin/tim/kenaikan-ku` · node `8:592`
- *Isi*: header + "Batal" & "Terapkan ke 38 pemain". 3 StatCard (Akan naik KU, Tetap di KU, Butuh keputusan). Note info acuan musim baru. Tabel (checkbox, Pemain, Usia di acuan baru, Dari badge, Ke badge — "Pilih tim KU14" warning bila perlu keputusan, Catatan).
- *Interaksi demo*: dihitung untuk semua pemain aktif dengan acuan 13 Jun 2028. Uncheck baris; pilih tim untuk baris keputusan; tombol Terapkan nonaktif selama masih ada keputusan; Terapkan ⏳ ⚡ ringkasan + "Kirim info ke orang tua" 💬.

### AD-09 · Jadwal
**Route** `/admin/jadwal` · node `8:848`
- *Isi*: header + "Tandai libur" & "Buat jadwal". Chip Minggu/Bulan/Daftar + label "4 – 10 Okt 2027". Kalender mingguan 7 kolom; event berwarna: latihan (brand-tint), pertandingan (warning-bg), libur (danger-bg), tim KU8 (cream), KU10/KU14 Dev (info-bg). Legenda di bawah.
- *Interaksi demo*: Buat jadwal → dialog (tim, jenis, lokasi, tanggal, jam, ulangi mingguan) → deteksi bentrok lapangan/pelatih → ⚡ event baru, muncul di pelatih & orang tua 💬. Klik event → drawer detail (RSVP ringkas, ubah "hanya sesi ini / semua berikutnya", batalkan). Tandai libur → ⚡ + 💬.

### AD-10 · Paket iuran
**Route** `/admin/iuran/paket` · node `8:1037`
- *Isi*: header "Iuran & tagihan" + "Tambah paket". Tabs Tagihan / **Paket iuran** / Diskon & beasiswa. Kiri: tabel paket (Paket+deskripsi, Berlaku untuk, Nominal, Siklus, Pemain, ⋯) dan kartu "Pengaturan tagihan otomatis" (3 input: tanggal terbit, jatuh tempo, pengingat WhatsApp). Kanan 380 px kartu "Diskon & beasiswa" dengan toggle.
- *Aturan UX*: ubah nominal berlaku untuk tagihan berikutnya; diskon saudara otomatis; beasiswa butuh persetujuan owner (⚡ approval).

### AD-11 · Tagihan
**Route** `/admin/iuran` · node `8:1300`
- *Isi*: header + "Kirim pengingat" & "Catat bayar tunai". Tabs (Tagihan aktif). 4 StatCard (Total, Terbayar %, Menunggu, Terlambat — angka dari invoices). Chip filter. Tabel (Pemain+orang tua, Paket, Nominal, Jatuh tempo, Metode, Status badge — Terlambat n hr / Menunggu / Lunas / Lunas · tunai / Lunas · beasiswa / Lunas · diskon saudara, ⋯).
- *Interaksi demo*: chip "Bukti perlu dicek (n)" → Cek bukti → dialog (file, jumlah, pengirim, rekening) → "Uang sudah masuk" ⚡ lunas + kuitansi 💬, atau "Tolak bukti" (wajib alasan) 💬. Kirim pengingat (pilih / massal terlambat; yang sudah kirim bukti dilewati) 💬, Catat tunai → dialog (nominal, tanggal, penerima) ⚡ lunas + kuitansi 💬.
- *Aturan UX*: pengingat manual maks 1×/hari per tagihan; ubah/batal wajib alasan.

### AD-12 · Pengumuman
**Route** `/admin/pengumuman` · node `8:1612`
- *Isi*: kiri kartu "Tulis pengumuman" (Judul, Isi pesan, chip Penerima: Semua orang tua/Per tim/Per KU/Tagihan terlambat, toggle "Kirim juga ke WhatsApp (n orang tua)", tombol Jadwalkan & Kirim sekarang). Kanan 420 px "Riwayat" (kartu: judul, audiens · tanggal, badge "Dibaca x/y").
- *Interaksi demo*: kirim ⏳ ⚡ masuk riwayat + muncul di Beranda orang tua ("Info terbaru") 💬 (pratinjau pesan WhatsApp ringkas + link).

### AD-13 · Laporan
**Route** `/admin/laporan` · node `8:1776`
- *Isi*: grid 6 kartu laporan (ikon, judul, deskripsi, tombol Excel & PDF): Daftar pemain per KU, Rekap kehadiran, Rekap iuran, Buku kas (khusus owner), Rapor perkembangan, Audit log. Kartu "Periode & filter" (3 input).
- *Interaksi demo*: Excel → unduh CSV asli dari data store (nama file sesuai laporan). PDF → toast "Menyiapkan file…" lalu `window.print()` halaman ringkas. Audit log hanya untuk owner (admin melihat badge kunci).

### AD-14 · Kas klub
**Route** `/admin/kas` · belum ada di Figma (keputusan owner produk, 27 Des 2026: admin boleh mencatat)
- *Isi*: catatan kas yang dibuat admin per bulan, 3 angka, tabel (bukti Lihat/Lengkapi, Ubah, Hapus + Urungkan). Bukti wajib ⏳ toast.
- *Efek*: langsung masuk Keuangan owner ("Dicatat Dewi Lestari") + notifikasi owner untuk catat/ubah/hapus.
- *Batas*: saldo dan buku kas lengkap tetap khusus owner (lihat AD-13). Catatan admin langsung berlaku tanpa persetujuan owner, berapa pun nominalnya (keputusan owner produk, 27 Des 2026).
- *State*: kosong, bulan tanpa catatan.

### AD-15 · Fasilitas & inventaris
**Route** `/admin/fasilitas` (`?tab=inventaris`) · belum ada di Figma; owner juga punya menunya
- *Fasilitas*: kartu per lokasi (lapangan, tim, sesi 7 hari), tambah/hapus fasilitas, tandai diperbaiki (alasan wajib) / siap. Lapangan diperbaiki + ada sesi → peringatan; jadwal tidak diubah otomatis. Lokasi baru ditambah owner di Pengaturan.
- *Inventaris*: 4 angka, cari/saring, tambah/ubah/hapus barang, ubah stok (masuk, rusak, diperbaiki, hilang, dibuang), pinjamkan ke pelatih, terima kembali (baik/rusak, boleh sebagian). Kategori **[BELUM FINAL]** di `lib/inventory.ts`.
- *State*: kosong per tab, hasil saring kosong.

### AD-16 · Pelatih
**Route** `/admin/pelatih`, `/admin/pelatih/profil/?id=` · belum ada di Figma (keputusan owner produk, 27 Des 2026)
- *Isi*: daftar pelatih (tim, status), undang pelatih, kirim ulang undangan, nonaktifkan/aktifkan, edit profil & foto, unggah lisensi. Admin tidak bisa mengubah peran atau membuka profil owner/admin.
- *Atur pelatih tim* (juga di OW-03): pilih pelatih kepala tiap tim, peringatan bila jadwalnya bentrok ⚡ portal pelatih langsung berubah. Pelatih yang masih punya tim tidak bisa dinonaktifkan.
- Setiap perubahan oleh admin langsung berlaku, dikabarkan ke owner, dan masuk audit log.
- *State*: kosong ("Belum ada pelatih").

---

## PELATIH (mobile)
Shell: status bar, app bar (judul H2 + sub), konten, footer aksi (opsional), bottom nav 5 tab. Pelatih demo = Coach Andi.

### PL-01 · Beranda pelatih
**Route** `/pelatih` · node `9:7`
- *Isi*: app bar "Halo, Coach Andi" / "Selasa, 5 Okt 2027" + lonceng. Kartu hero navy: badge "Sesi berikutnya" + jam, "KU12 Elite", lokasi, 3 kotak RSVP (Hadir/Izin/Belum jawab), tombol "Mulai absensi". "RSVP orang tua" (daftar izin/sakit/belum jawab dengan badge alasan). "Minggu ini" (kartu sesi).
- *Interaksi demo*: angka RSVP real-time dari store (orang tua mengubah RSVP → langsung berubah). Mulai absensi ⟶ PL-02.
- *State*: kosong (tidak ada sesi hari ini → sesi terdekat); sesi dibatalkan → kartu abu.
- (+) Kartu "Nilai KU12 Elite" muncul setelah absensi disimpan ⟶ PL-04; 4 angka (tim diampu, pemain, sesi terjadwal, rata-rata kehadiran); tautan Kirim info ⟶ PL-05.

### PL-02 · Absensi (offline)
**Route** `/pelatih/absensi/[sessionId]` · node `9:130`
- *Isi*: app bar back + "Absensi KU12 Elite" / "Sel, 5 Okt · 16.00". Note warning "Tidak ada sinyal…" (bila Mode offline aktif). Chip Semua/Belum + "Semua hadir". Kartu per pemain: avatar, nama, keterangan RSVP, segmen H / I / S / A (H hijau, I warning, S info, A danger). Footer "Simpan absensi (n/15)".
- *Interaksi demo*: status awal terisi dari RSVP. Simpan saat offline → antrean (badge "Menunggu sinkron"); matikan Mode offline → otomatis terkirim (toast "Absensi terkirim") ⚡ kehadiran & status sesi di Dashboard owner.

### PL-03 · Tim saya
**Route** `/pelatih/tim` · node `9:296`
- *Isi*: chip tim, kotak cari, kartu pemain yang dibuka (border hijau: nama, nomor/posisi/usia, % hadir, Note merah medis, kotak kontak darurat + tombol Telepon), daftar pemain lain (label play-up).
- *Interaksi demo*: ketuk kartu → melebar (accordion). Telepon → `tel:`. Pelatih tidak melihat dokumen & iuran.

### PL-04 · Penilaian per sesi & rekap bulanan
**Route** `/pelatih/penilaian` (`?tab=rekap`), `/pelatih/penilaian/sesi/?id=`, `/pelatih/penilaian/[playerId]` · node `9:420`
Berbeda dari Figma (keputusan owner produk, 27 Des 2026): pemain dinilai **sehabis setiap sesi latihan**, lalu nilainya direkap per bulan. Skala tetap 1–5.
- *Tab Per sesi*: "Perlu dinilai" (sesi yang sudah diabsen; sesi tanpa absensi diarahkan ke PL-02) dan "Sudah dinilai".
- *Nilai sesi*: hanya pemain yang hadir. Pilih aspek, "Isi yang kosong" untuk semua lalu ubah pengecualian, catatan per pemain opsional (hanya untuk pelatih), draf otomatis. Semua aspek wajib terisi untuk setiap pemain yang hadir: tombol menuntun "Lanjut ke Shooting" dst., dan Simpan baru muncul aktif setelah aspek terakhir lengkap. Saat offline masuk antrean dan terkirim bersama absensi.
- *Tab Rekap bulanan*: pilih tim & bulan; rata-rata tim, aspek terlemah, rata-rata tiap pemain. Bulan yang sudah selesai bisa dibagikan sekaligus satu tim.
- *Perkembangan pemain*: nilai rata-rata, perbandingan dengan bulan sebelumnya (hanya aspek yang sama), batang per aspek, catatan untuk orang tua, riwayat per sesi. Bagikan ⚡ Rapor orang tua 💬. Bulan berjalan bisa dibagikan setelah konfirmasi.
- Absensi diubah menjadi tidak hadir → nilai pemain itu di sesi tersebut dihapus.

### PL-05 · Info ke orang tua
**Route** `/pelatih/pesan` · node `9:578`
- *Isi*: "Kirim ke" chip (KU12 Elite/KU12 Dev/Pilih pemain), "Template cepat" (3 opsi, terpilih brand-tint + centang), textarea Pesan, Note info. Footer "Kirim ke n orang tua".
- *Interaksi demo*: template mengisi teks; kirim ⚡ pengumuman (audiens tim) 💬; muncul di beranda orang tua.

### PL-06 (+) · Jadwal pelatih
**Route** `/pelatih/jadwal`
- *Isi*: "Jadwal saya" / "Semua tim", strip minggu, kartu sesi dengan tombol absensi dan nilai pemain (hanya untuk tim sendiri).

### PL-07 (+) · Profil pelatih
**Route** `/pelatih/profil`
- *Isi*: foto, data pribadi, lisensi (unggah berkas), tim diampu, riwayat mengajar, rekap nilai, kirim info, keluar.
- *Interaksi demo*: perubahan profil ⚡ notifikasi owner dan OW Staf.

---

## ORANG TUA (mobile)
Menu bawah: Beranda, Anak, Jadwal, Bayar, Profil. Fitur bertanda (+) diambil dari referensi portal orang tua (Des 2026), dengan warna, nilai 1–5, dan pembayaran transfer milik SportGather.
Orang tua demo = Bu Rina Marlina (Ahmad KU12 Elite, Zahra KU8 — saudara, diskon 15%).

### OT-01 · Daftarkan anak
**Route** `/ortu/daftar` · node `10:4`
- *Isi*: app bar back + "Daftarkan anak" / "Belajar Basket Akademi · langkah 2 dari 3". Kartu klub (brand-tint, ikon QR), progress 3 segmen, "Data anak": Nama, Tanggal lahir, Jenis kelamin, Sekolah, Riwayat medis (opsional), baris "Perkiraan kelompok umur" + badge KU (dihitung live dari tgl lahir & aturan KU). Footer "Lanjut ke unggah dokumen".
- *Interaksi demo*: langkah 3 unggah dokumen (akta, KK, pas foto — input file/kamera) + persetujuan privasi & izin foto → Kirim ⚡ registrasi baru muncul di AD-05 💬 "Pendaftaran diterima".

### OT-02 · Masuk dengan OTP
**Route** `/ortu/masuk` · node `10:62`
- *Isi*: logo, "Masukkan kode OTP", "Kode 6 digit dikirim ke WhatsApp 0812-••••-4455. Berlaku 5 menit.", 6 kotak OTP (aktif border hijau 2 px), "Kirim ulang (0:42)" countdown, tombol Masuk, Note info "Tanpa password…".
- *Interaksi demo*: sebelum layar ini ada langkah input nomor WA. Kode OTP muncul di Kotak WhatsApp simulasi 💬 (mis. 482913); kode salah → kotak merah + sisa percobaan (maks 5).

### OT-03 · Beranda orang tua
**Route** `/ortu` · node `10:110`
- *Isi*: app bar "Halo, Bu Rina" + lonceng. Switcher anak (pill Ahmad · KU12 aktif, Zahra · KU8, +). Kartu hero navy "Latihan berikutnya" + tombol Hadir/Izin. Kartu tagihan warning (bila belum lunas) + Bayar. 2 kartu stat (Kehadiran, Skill rata-rata). "Info terbaru" (pengumuman).
- *Interaksi demo*: ganti anak → semua kartu berganti. RSVP dari kartu ⚡ (terlihat di PL-01). Tagihan lunas → kartu hilang.
- (+) 4 kartu ringkas menggantikan 2 kartu stat: Kehadiran, Rapor, Jadwal, Tagihan ⟶ halaman terkait. Notifikasi bisa disaring Jadwal/Pembayaran/Klub; perubahan jadwal dan pengingat tagihan ikut masuk.

### OT-04 · Jadwal & RSVP
**Route** `/ortu/jadwal` · node `10:224`
- *Isi*: strip 7 hari (hari terpilih hijau, titik = ada kegiatan). Kartu sesi: tanggal/jam, badge status (Belum dijawab/Libur/Hadir/Izin/Sakit), judul, lokasi; sesi yang perlu dijawab punya 3 tombol Hadir/Izin/Sakit.
- *Interaksi demo*: Izin/Sakit → bottom sheet alasan opsional ⚡ RSVP. Lokasi → buka Google Maps.
- (+) Pindah minggu sampai 8 minggu ke depan; minggu tanpa jadwal menampilkan jadwal rutin tim.

### OT-05 · Bayar iuran
**Route** `/ortu/bayar/[invoiceId]` · node `10:346`
- *Isi* (berbeda dari Figma, Midtrans ditunda): kartu ringkasan + total; "1. Transfer ke rekening klub" (bank, nomor utuh + Salin, jumlah + Salin); "2. Kirim bukti transfer" (nama pengirim, unggah foto/PDF maks. 5 MB, "Pakai bukti contoh"). Footer "Kirim bukti transfer".
- *Interaksi demo*: Kirim ⏳ ⚡ tagihan "Bukti perlu dicek" di AD-11 + notifikasi admin. Setelah admin mengonfirmasi 💬 kuitansi → layar "Pembayaran diterima" + Lihat kuitansi.
- *State*: menunggu dicek, ditolak (alasan + kirim ulang), klub belum punya rekening (bayar tunai).

### OT-06 · Riwayat & kuitansi
**Route** `/ortu/pembayaran` · node `10:409`
- *Isi*: chip Semua/Ahmad/Zahra, kartu warning "Belum dibayar" + Bayar, "Riwayat" (ikon centang hijau, label, tanggal · metode, nominal, "Kuitansi ↓"), keterangan diskon saudara.
- *Interaksi demo*: Kuitansi → halaman kuitansi printable (`/ortu/kuitansi/[id]`) dengan tombol Unduh PDF (print).
- (+) Tab Tagihan (total belum dibayar, Bayar sekarang, Unduh tagihan), Riwayat, Cara bayar (rekening klub & tunai).

### OT-07 · Rapor perkembangan
**Route** `/ortu/rapor` · node `10:516`
- *Isi*: chip periode, kartu navy (avatar, nama, tim & pelatih, skor rata-rata 3,8 dari 5), kartu bar skill per aspek (naik ditandai ▲ hijau), kartu Catatan pelatih.
- *Interaksi demo*: data dari assessments yang `shared`; rapor adalah rekap bulanan dari PL-04 yang sudah dibagikan. Zahra belum ada rapor → state kosong "Pelatih menilai setiap sesi latihan, lalu membagikan rekapnya tiap bulan".
- (+) Perbandingan rata-rata dengan periode sebelumnya.
- (+) "Nilai per sesi latihan": orang tua melihat nilai tiap sesi begitu pelatih menyimpannya (keputusan owner produk, 27 Des 2026), dengan notifikasi. Catatan per sesi tetap hanya untuk pelatih.

### OT-08 · Profil & data
**Route** `/ortu/profil` · node `10:614`
- *Isi*: "Anak terdaftar" (2 baris), "Privasi data anak" (toggle Izin foto & video, toggle Notifikasi WhatsApp), "Unduh data anak", "Minta hapus data" (ikon merah).
- *Interaksi demo*: toggle ⚡ guardian; unduh → toast "File dikirim dalam 24 jam" 💬; hapus → dialog konfirmasi + alasan ⚡ approval `data_deletion` di OW-06.
- (+) Edit profil saya (foto, nama, email, alamat; nomor WA lewat admin), Bantuan (pertanyaan umum & pesan ke admin ⚡ notifikasi admin), Keluar.

### Tambahan · Anak saya & detail anak
**Route** `/ortu/anak`, `/ortu/anak/detail/?id=&tab=` · belum ada di Figma
- *Isi*: daftar anak + pendaftaran yang masih diperiksa. Detail 4 tab: Informasi, Rapor, Kehadiran (persentase, jumlah hadir/izin/sakit/tidak hadir, riwayat per tanggal), Dokumen (akta kelahiran, kartu keluarga, pas foto: status, lihat, unggah/ganti).
- *Unggah dokumen*: orang tua mengunggah ⚡ admin mendapat notifikasi → profil pemain, tab Dokumen → Periksa → Verifikasi atau Tolak + alasan 💬 ⚡ orang tua. Akta & KK wajib; Zahra sengaja belum punya keduanya. Demo hanya mencatat nama file.
- *Edit profil & foto*: orang tua mengubah foto, sekolah, dan riwayat medis (⚡ notifikasi admin & pelatih). Nama, tanggal lahir, dan tim tetap dikelola admin. Foto dipotong persegi 256 px, disimpan hanya di browser, dan tampil di semua peran.
- *State*: belum ada anak, belum ada rapor, belum ada riwayat kehadiran, dokumen belum ada.
