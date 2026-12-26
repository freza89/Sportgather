# SportGather — Demo klikable

Demo web tanpa backend: 33 layar untuk Owner, Admin, Pelatih, dan Orang tua. Semua data tersimpan di browser.

## Menjalankan di laptop
Butuh Node.js 22.12 atau lebih baru.
```
npm install
npm run dev        # http://localhost:3200
```
Demo memakai npm sendiri, terpisah dari pnpm di root repo.

## Menyiapkan presentasi
1. Buka `/`, tekan **Reset data demo**, lalu ikuti `docs/demo-script.md` (juga ada di tautan *Skenario demo*).
2. Ganti peran, buka kotak WhatsApp, dan panel demo (⚙) lewat tombol mengambang di kanan bawah.
3. Kode OTP login orang tua: `482913`. OTP lain muncul di kotak WhatsApp simulasi.
4. Data hanya ada di satu browser. Laptop dan HP tidak saling terhubung, jadi jalankan semua peran di perangkat yang sama.
5. "Hari ini" di demo selalu 5 Oktober 2027.

Reset juga ada di panel demo. Bila tampilan tetap aneh, hapus data situs di pengaturan browser.

## Build dan deploy
```
npm run typecheck && npm run lint && npm run build   # hasil statis di out/
```

**Vercel, dari repo**
1. *Add New → Project*, lalu impor repo ini.
2. **Root Directory**: `demo`. Framework: Next.js.
3. **Install Command**: `npm ci`. Build Command biarkan `npm run build`.
4. Tidak perlu Environment Variables. Tekan *Deploy*.

**Vercel, dari terminal**
```
cd demo
npx vercel          # pratinjau
npx vercel --prod   # alamat tetap
```

**Netlify**: Base directory `demo`, Build command `npm run build`, Publish directory `demo/out`. Bisa juga menarik folder `out/` ke Netlify Drop.

Alamat hasil deploy bisa dibuka siapa saja yang punya tautannya, kecuali Anda mengaktifkan proteksi di Vercel atau Netlify.

## Isi folder
```
demo/
├─ app/, components/, lib/, store/ ← kode demo
├─ CLAUDE.md              ← instruksi utama untuk Claude Code (dibaca otomatis)
├─ PROMPT-DEMO.md         ← prompt pembuka + prompt lanjutan per milestone
├─ docs/
│  ├─ design-tokens.md    ← warna, font, radius, komponen, ikon, navigasi
│  ├─ screens.md          ← spesifikasi 33 layar: route, isi, interaksi, aturan UX, state
│  ├─ data-model.md       ← isi seed.json, store, aturan KU & statistik
│  ├─ demo-script.md      ← skenario presentasi 7 menit
│  ├─ acceptance.md       ← milestone M0–M5 & definisi selesai
│  └─ figma.md            ← tautan Figma & node ID tiap layar
├─ mock/seed.json         ← data fiktif: 142 pemain, 7 tim, tagihan, jadwal, RSVP, dll.
└─ scripts/generate_seed.py ← pembuat seed.json (deterministik)
```

Semua data fiktif. Tidak ada kunci API atau data pribadi asli di folder ini.
