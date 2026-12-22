# PHASE 4 CLOSEOUT & VISUAL/AUDIO PRODUCTION HANDOFF

Tanggal: 2026-12-22
Branch: `feature/combat-effects`
Baseline commit saat audit: `3009fca887194f58a32621e8e1ff1e31ae40ac1b`
PR: #1 (Draft, open, belum merged)

## Tujuan dokumen

Dokumen ini mengonsolidasikan hasil audit Fase 4 yang sudah dapat dibuktikan dan menetapkan paket kerja pertama untuk produksi visual/audio. Ini bukan persetujuan canon, bukan persetujuan lisensi aset tertentu, dan bukan pernyataan bahwa Fase 4 sudah ditutup.

## 1. Hasil teknis terverifikasi

GitHub Actions run #404 / ID `50996964674` pada baseline commit di atas selesai dengan conclusion **success**. Job `smoke-tests` dan semua langkahnya selesai, termasuk:
- audit reachable Git history untuk pola secret umum;
- instalasi dependency melalui `npm ci`;
- prototype smoke tests;
- instalasi Chromium;
- browser end-to-end tests;
- unggah diagnostics.

Run #404 mengonfirmasi workflow selesai, tetapi angka detail test dan jumlah blob harus diambil dari output/artifact audit sebelum ditulis sebagai angka baru. Tidak ada klaim uji Android fisik, output speaker, atau production deployment dari run ini.

Perubahan arsitektur terakhir:
- `world-config.js` melakukan recursive deep-freeze pada konfigurasi dunia.
- Regression guards memeriksa immutability bounds, depth, render-depth offsets, obstacles, dan lights.
- Arc Pulse test diperbaiki agar cooldown assertion mengikuti ability registry sebagai sumber konfigurasi.
- Eksperimen Sektor 9 sudah dikeluarkan dari runtime, stylesheet, dan browser tests; sistem eksplorasi dan combat inti dipertahankan.

## 2. Inventaris aset runtime

Recursive tree pada commit baseline memuat 52 entri. Runtime `public/` hanya memiliki:
- `public/index.html`
- `public/style.css`
- modul JavaScript di `public/src/`, termasuk audio manager, environment kit, battle scene, combat feedback, dan world config.

Tidak ditemukan file runtime dengan ekstensi gambar (PNG/JPEG/WebP/GIF/SVG), audio (MP3/WAV/OGG), atau font (TTF/OTF/WOFF). Tidak ditemukan folder `public/assets` atau manifest aset produksi.

Implikasi:
- Visual saat ini masih dihasilkan dari placeholder/programmatic geometry.
- Audio saat ini adalah Web Audio synthesis/dispatch prototipe, bukan rekaman SFX atau musik produksi.
- Belum ada aset produksi yang memerlukan klaim lisensi atau atribusi; namun setiap aset baru wajib masuk manifest sebelum dipakai.
- Tidak boleh menambahkan paket aset acak hanya untuk mengubah tampilan preview.

## 3. Gate Fase 4 — status sebenarnya

### Dapat ditutup melalui pekerjaan mandiri
- [x] Lockfile dan `npm ci` digunakan di CI.
- [x] Workflow permission dibatasi dan third-party actions dipin ke SHA.
- [x] Phaser CDN menggunakan SRI SHA-384 dan CORS.
- [x] Reachable-history heuristic scanner berjalan sebagai bagian CI dengan fail-on-findings.
- [x] Arsip sumber lore dan peta traceability lintas sumber tersedia.
- [x] Konflik lore/design yang ditemukan dicatat; tidak ada canon yang diubah otomatis.
- [x] Sektor 9 eksperimental dilepas tanpa menghapus sistem inti.
- [x] Deep immutability world config memiliki regression guards.
- [x] Run #404 selesai sukses.

### Tetap memerlukan keputusan/persetujuan pemilik
- [ ] D-01–D-14: keputusan konflik canon/design. Rekomendasi di docket tetap proposal, bukan keputusan.
- [ ] D-15: keputusan apakah riwayat Git publik perlu ditulis ulang. Tidak ada rewrite tanpa izin eksplisit.
- [ ] D-16: keputusan nasib prototype root `index.html`, `src/`, dan `style.css`. Tidak ada penghapusan tanpa izin.
- [x] D-17: visibility repository Public sudah dipilih pemilik.
- [ ] Review semantik seluruh materi historis yang masih dapat diakses publik. Heuristic scan bukan pengganti pemeriksaan konteks manusia.
- [ ] Konfirmasi cakupan seluruh remote refs, dangling/unreachable objects, dan batasan audit historis. CI scanner hanya membuktikan blob reachable dari refs yang di-checkout.
- [ ] Verifikasi Cloudflare production deployment secara independen. Branch Preview bukan production.
- [ ] Persetujuan sumber/visual reference dan provenance untuk aset pertama sebelum aset tersebut masuk runtime.

**Kesimpulan gate:** Fase 4 belum dapat dinyatakan selesai 100% selama keputusan pemilik, semantic publication review, dan verifikasi production deployment belum ditutup. Jangan mengubah persentase menjadi 100% hanya karena CI hijau.

## 4. Paket produksi visual pertama

Tujuan slice pertama adalah membuat preview berikutnya tampak jelas berbeda dari prototype geometri, dengan satu ruang eksplorasi kecil yang memiliki identitas material, pencahayaan, karakter, dan UI konsisten. Area ini harus tetap diberi status non-canon sampai lokasi cerita dipilih.

Urutan deliverable:

1. **Art direction board**
   - 2.5D HD pixel art; top-down 3/4 untuk eksplorasi.
   - Hard Sci-Fi, Industrial-Punk, Scavenger-Punk.
   - Material language: worn metal, salvage plates, cable bundles, technical glass, stone/debris, restrained Aether light.
   - Tetapkan palette swatches, outline/shadow rules, lighting direction, contrast tiers, pixel density, dan integer scale.
   - Hindari menetapkan lambang faksi, teknologi spesifik, atau simbol lore yang masih belum disetujui.

2. **Environment kit**
   - Satu ground/tile family yang koheren.
   - Variasi panel lantai, seam, edge, crack, debris, pipa/kabel, crate, lampu, dan satu focal prop generik.
   - Layering: ground, decals, props, emissive/light accents, foreground.
   - Pisahkan visual bounds dari collision footprint; pivot/anchor dicatat di manifest.

3. **Character presentation**
   - Kaelen final harus menunggu referensi visual sumber yang sahih dan keputusan desain yang diperlukan.
   - Sambil menunggu, gunakan hanya mannequin/character test generik yang jelas non-canon untuk memvalidasi skala dan animasi; jangan mengklaimnya sebagai desain Kaelen.
   - Minimal animasi slice: idle, walk directional set yang sesuai, interact, hit/feedback jika dibutuhkan.
   - Simpan frame dimensions, frame rate/per-frame duration, pivot, foot anchor, dan collision footprint.

4. **UI visual identity**
   - Dialog, objective tracker, interaction prompt, party/battle panels, buttons, focus states.
   - Hierarki teks dan kontras harus terbaca di viewport sempit.
   - Jangan hanya mengubah warna; bentuk panel, framing, icon language, typography, dan state feedback perlu konsisten.

5. **Combat readability**
   - Satu set hit flash, impact, guard/shield, projectile/ability pulse, target marker.
   - Efek harus mengikuti event descriptor dari combat feedback layer; presentation tidak boleh mengambil alih aturan damage atau balance.
   - Efek harus punya lifecycle cleanup dan reduced-motion/low-effects fallback bila diperlukan.

## 5. Paket audio produksi pertama

Audio manager yang ada tetap menjadi fondasi. Aset audio baru harus masuk manifest dan diuji melalui browser.

Tahap A — exploration:
- UI confirm/cancel;
- interaction tap/activation;
- objective update;
- footsteps generik yang belum mengunci material final;
- industrial room tone, distant machinery, subtle electrical ambience.

Tahap B — combat:
- attack/weapon family setelah equipment design jelas;
- hit, guard, dodge, telegraph, impact;
- Aether/Core resonance sebagai motif audio abstrak, tanpa menetapkan lore baru;
- battle music setelah tempo dan durasi encounter lebih stabil.

Setiap file wajib mencatat codec, sample rate, channel count, duration, loudness/peak review, loop points bila ada, source/creator, license, attribution, acquisition date, dan proof. Audio tetap opt-in, user-unlocked, punya bus terpisah dan fallback senyap.

## 6. Definition of done untuk visual/audio vertical slice

Slice baru layak dipresentasikan sebagai kemajuan visual/audio ketika:
- ada set environment art yang koheren, bukan sekadar variasi geometri;
- karakter/placeholder animasi memakai spritesheet yang nyata dan konsisten;
- UI memiliki treatment visual yang berbeda dan terintegrasi;
- minimal satu interaksi eksplorasi memiliki SFX produksi yang berlisensi jelas;
- aset memiliki manifest/provenance lengkap;
- scene benar-benar memuat dan menggunakan aset tersebut;
- smoke dan Chromium E2E lulus;
- ukuran payload dan decoded memory diperiksa;
- narrow mobile viewport lulus;
- Android fisik dan keluaran speaker dicatat sebagai validasi terpisah, tidak diasumsikan dari CI.

## 7. Urutan kerja setelah closeout

1. Selesaikan keputusan pemilik yang memblokir gate canon/publication tanpa mengubahnya sepihak.
2. Selesaikan semantic review dan catat cakupan/limitasi audit historis.
3. Dapatkan akses log/status yang diperlukan untuk memverifikasi production deployment.
4. Setujui visual reference dan provenance aset pertama.
5. Mulai vertical slice visual/audio di branch fitur, bukan di `main`.
6. Jalankan CI, lalu tunjukkan preview hanya ketika perubahan visual cukup substansial untuk dievaluasi.

## 8. Batas klaim

- GitHub Actions success bukan bukti uji perangkat Android.
- Chromium audio dispatch bukan bukti speaker menghasilkan suara.
- Cloudflare branch Preview bukan production deployment.
- Heuristic secret scan bukan semantic PII clearance.
- Dokumen rencana dan art direction bukan aset final.
- Tidak ada keputusan canon, penghapusan legacy, atau rewrite Git history yang dilakukan oleh dokumen ini.
