# Data demo — `mock/seed.json`

Dibuat oleh `scripts/generate_seed.py` (deterministik, seed 2027). Jalankan ulang bila ingin mengubah data: `python3 scripts/generate_seed.py`.
Semua nama dan angka fiktif.

## Isi
| Key | Isi |
|---|---|
| `_meta` | `today` (2027-10-05), `acuanUtama` (2027-06-14), `kuRule` (`MAX_N`) |
| `club` | profil klub (nama, kota, tahun berdiri; opsional: `logo`, `about`, `address`, `phone`, `email`, `instagram`, `website`, `hours`), paket langganan, rekening (`number` contoh, tampil utuh hanya untuk orang tua), lokasi, musim |
| `staff[]` | owner, admin, 4 pelatih (`role`: owner/admin/coach, `status`: active/invited), `profile` opsional (tanggal lahir, alamat, email, kontak darurat; pelatih: keahlian & lisensi) |
| `teams[]` | 7 tim: `ku`, `level`, `coachId`, `quota`, `fee` (id paket), `slots`, `locationId` |
| `players[]` | 143 (142 aktif + 1 nonaktif): `dob`, `ageAtAcuan`, `ku`, `kuIfUnderN`, `teamId`, `playStatus` (ok / play_up_from_KUx / play_down), `documents` (complete / missing_docs = akta & KK / missing_birth_cert / missing_family_card / missing_photo), `docUploads` (kiriman orang tua per jenis: `file`, `at`, `status` review / rejected, `reason`; dihapus setelah diverifikasi), `medical`, `attendance30d`, `guardianIds` |
| `guardians[]` | orang tua: `phone`, `email`/`address`/`photo` opsional (`photo` juga di `players[]`), `waOptIn`, `photoConsent`. `g001` = Bu Rina (2 anak) |
| `registrations[]` | 4 pendaftar menunggu verifikasi + hasil cek dokumen |
| `competitions[]` | 3 kompetisi, `status`: primary / registration / done |
| `sessions[]` | jadwal 4–10 Okt 2027: `type` training / match / holiday, `status` |
| `rsvp[]` | RSVP semua sesi: `status` yes / excused / sick / pending, `reason` |
| `feePackages[]`, `discounts[]` | paket iuran & diskon |
| `invoices[]` | 142 tagihan Okt 2027: `status` paid / pending / overdue, `method` (Transfer bank / Tunai), `note` (diskon/beasiswa), `proof` (`at`, `sender`, `file`: bukti transfer yang dikirim orang tua; 2 contoh menunggu dicek), `proofRejected` (alasan penolakan) |
| `paymentHistory[]` | riwayat bayar keluarga Bu Rina |
| `club.locations[].facilities[]` | lapangan (`court`) & pendukung (`support`), `status` ready/repair, `note`, `since`. `courts` selalu = jumlah fasilitas `court` |
| `inventory[]` | barang klub: `good` (baik, termasuk dipinjam), `damaged`, `min` (batas menipis), `loans[]` (peminjam staf). Tersedia = `good` − dipinjam |
| `transactions[]` | buku kas Mei–Okt 2027 (contoh): `type` in/out, `category`, `desc`, `amount`, `method`, `proof` (nama file nota/bukti, wajib saat mencatat), `by` (pencatat; kosong = owner). Iuran Oktober tidak ada di sini karena dihitung dari `invoices` |
| `openingBalance` | saldo awal buku kas (contoh) |
| `approvals[]` | 3 permintaan: bank_change, play_down, scholarship |
| `skillAspects[]`, `assessments[]` | aspek & rapor bulanan Ahmad (Jul–Sep 2027, shared) |
| `sessionScores[]` | nilai per pemain per sesi latihan (Sep 2027, dua tim Coach Andi); rapor September Ahmad dihitung dari sini |
| `announcements[]` | riwayat pengumuman |
| `importPreview` | hasil tinjauan impor Excel (AD-01) |
| `demoUsers` | id pengguna untuk tiap peran |

## Store (Zustand) — yang perlu ditambahkan di runtime
- `role`: owner | admin | coach | parent
- `activeChildId` (orang tua)
- `attendance[]`: `{ sessionId, playerId, status: H|I|S|A, syncedAt|null }`
- `waInbox[]`: `{ id, to, toName, text, at, kind: otp|invite|reminder|announcement|receipt|info }`
- `offlineMode: boolean`, `emptyStateDemo: boolean`, `pendingSync[]`, `pendingScores[]`
- `auditLog[]`: `{ at, actor, action, target }` (akses dokumen, ekspor, keputusan persetujuan)
- `actions`: `rsvp()`, `saveAttendance()`, `submitProof(id, sender, file)`, `confirmTransfer(id)`, `rejectProof(id, reason)`, `recordCash()`, `sendReminder()`, `approve(id)`, `reject(id, reason)`, `inviteStaff()`, `createSession()`, `markHoliday()`, `sendAnnouncement()`, `saveSessionScores()`, `shareReports()`, `setKuRule(rule)`, `approveRegistration()`, `resetDemo()`

## Aturan turunan
**KU (kelompok umur)** — dihitung dari tanggal lahir dan tanggal acuan kompetisi utama:
```ts
age = usia penuh (tahun) pada tanggal acuan
MAX_N:   KU = bilangan genap terkecil N dengan age <= N
UNDER_N: KU = bilangan genap terkecil N dengan age <  N
KU dibatasi 8..16 (di bawah 8 → KU8; di atas 16 → "Lulus akademi")
```
`playStatus`: tim.ku > pemain.ku → play-up; tim.ku < pemain.ku → play-down (butuh persetujuan owner).
Mengganti aturan dari `MAX_N` ke `UNDER_N` mengubah KU **75 pemain aktif**, 4 di antaranya "Lulus akademi" (pakai angka ini untuk pratinjau di AD-02, tapi hitung dari data).

**Statistik**
- Pemain aktif = players.status == active
- Kehadiran 30 hari = rata-rata `attendance30d` pemain aktif (format %), diperbarui ringan saat absensi disimpan
- Iuran terbayar % = jumlah Rp tagihan paid / total Rp tagihan periode berjalan
- Terlambat = invoices.status == overdue (jumlah & Rp)
- Pemain per KU = hitung `ku` pemain aktif
- Bukti perlu dicek = tagihan belum lunas yang punya `proof`; belum dihitung sebagai uang masuk sampai admin mengonfirmasi
- Saldo klub = `openingBalance` + semua uang masuk - semua uang keluar

**Format**
- Uang: `Intl.NumberFormat('id-ID')` → `Rp450.000`; ringkas `Rp44,1 jt`
- Tanggal: `Kam, 7 Okt 2027`; waktu `16.00`
- Nomor rekening/WA tersamar: `•••• 4821`, `0812-••••-4455`
