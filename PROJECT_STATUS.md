# PROJECT STATUS — AETHERBOUND

**Status umum:** Fondasi eksplorasi prototype dan battle prototype 0.5 tersedia; party logic sudah menjadi fondasi data tetapi belum terhubung ke battle runtime. Seluruh visual, arena, unit, dan konten uji tetap placeholder non-canon. Validasi terbaru run #163: smoke tests dan instalasi Chromium lulus, 14 browser E2E lulus, 2 gagal pada input mobile D-pad dan keyboard lane.
**Branch:** main
**Target:** Browser Android dan PC

## Milestone selesai
- [x] Prototype 0.1: game termuat, kontrol sentuh, interaksi penanda.
- [x] Prototype 0.2: interaksi reusable, NPC/terminal/penanda uji, dialog multi-halaman.
- [x] Prototype 0.3: tracker tiga objektif eksplorasi.
- [x] Prototype 0.4: collision terhadap delapan reruntuhan.
- [x] Pengguna mengonfirmasi fitur 0.1–0.4 berjalan pada Android.
- [x] Menambahkan Node.js smoke tests dan GitHub Actions workflow untuk push/PR ke main.
- [x] Memisahkan perhitungan gerak/collision dan progres quest ke `public/src/game-logic.js` agar dapat diuji tanpa browser.
- [x] Menambahkan unit test untuk batas arena, collision, normalisasi diagonal, dan progres quest.
- [x] Memisahkan perpindahan halaman dialog dan pemilihan target interaksi terdekat ke helper yang dapat diuji.
- [x] Memperbaiki normalisasi gerak diagonal agar hanya dilakukan sekali.
- [x] Menambahkan regression test untuk target prompt interaksi dan normalisasi diagonal.
- [x] Menambahkan `VISUAL_AUDIO_PRODUCTION_PLAN.md` sebagai rencana produksi tanpa mengubah canon.
- [x] Memisahkan konfigurasi dunia eksplorasi ke `public/src/world-config.js`: ukuran 960×540, grid referensi 48 unit, batas arena, titik awal, obstacle, lampu, dan urutan depth layer.
- [x] Menerapkan depth sorting berbasis posisi Y untuk pemain dan objek interaktif; UI/dialog berada pada layer terpisah di atas dunia.
- [x] Menambahkan regression test untuk konfigurasi grid, urutan layer, dan pemuatan modul konfigurasi.
- [x] Menambahkan environment kit modular non-canon di `public/src/environment-kit.js` untuk lantai/grid, reruntuhan sebagai props terpisah, dan lampu animasi.
- [x] Memindahkan render dekorasi arena dari scene utama ke environment kit; data obstacle/lampu tetap berasal dari konfigurasi dunia.
- [x] Memperbaiki layer marker interaksi dan seluruh elemen dialog agar memakai depth token yang konsisten.
- [x] Menambahkan offset depth berbasis titik kaki/bagian terbawah visual untuk pemain, reruntuhan, NPC, terminal, dan beacon.
- [x] Menambahkan empat variasi bentuk/material dekorasi reruntuhan secara deterministik; seluruhnya tetap placeholder non-canon.
- [x] Menambahkan smoke assertions untuk render depth anchor dan variasi props.
- [x] Menambahkan `public/src/audio-manager.js` dengan bus master/music/ambience/SFX, pengaturan volume, mute, dan fallback senyap saat Web Audio tidak tersedia.
- [x] Mengaktifkan audio hanya setelah input pengguna agar mematuhi kebijakan autoplay browser.
- [x] Menambahkan kontrol mute dan slider volume master pada antarmuka; audio uji berupa nada sintetis singkat hanya untuk interaksi.
- [x] Menghubungkan satu instance audio manager ke scene dan kontrol UI; menambahkan test untuk fallback, unlock, pembatasan volume, mute, dan pemutaran nada.
- [x] Memverifikasi GitHub Actions run #68 dan #69: smoke tests Node.js berhasil.
- [x] Menambahkan Playwright 1.56.1 sebagai dev dependency dan konfigurasi Chromium.
- [x] Menambahkan server statis lokal khusus tes browser.
- [x] Menambahkan E2E untuk boot Phaser, gerak keyboard, interaksi NPC/dialog/objektif, serta mute dan volume audio.
- [x] Memperbarui workflow GitHub Actions agar memasang Chromium dan menjalankan E2E setelah smoke tests.

## Validasi otomatis
Workflow `.github/workflows/prototype-check.yml` menjalankan:
1. `npm run test:smoke` — tes struktur, sintaks, dan logika helper dengan Node.js.
2. `npm run test:e2e` — uji browser Chromium menggunakan Playwright.
**Validasi terbaru:** Run #163 (commit `5315b3e`) smoke tests dan instalasi Chromium lulus; 14 dari 16 browser E2E lulus. Dodge kini lulus. Dua kegagalan tersisa: sentuhan D-pad battle tidak bergerak (tes sebelumnya menghitung posisi tombol sebelum memastikan tombol masuk viewport) dan keyboard lane tidak bergerak (scene perlu mengambil fokus canvas setelah battle diluncurkan). Perbaikan fokus canvas dan scroll kontrol ke viewport sudah disiapkan untuk validasi berikutnya. Tes browser CI bukan pengganti pengujian Android fisik.

## Belum dibuat
- [x] Verifikasi workflow Playwright run #79: smoke tests, instalasi Chromium, dan browser E2E berhasil.
- [x] Verifikasi workflow run #91: smoke tests, instalasi Chromium, dan browser E2E berhasil; cakupan collision, batas arena, dialog, dan viewport mobile lulus.
- [ ] Audit visual runtime pada browser Android/PC; viewport mobile di Chromium bukan validasi perangkat Android fisik.
- [x] Memindahkan quest tracker, prompt interaksi, dan dialog dari teks Phaser yang ikut mengecil ke DOM overlay responsif; run #130 lulus smoke dan Chromium E2E untuk viewport 390px.
- [x] Memoles skin UI prototype dengan palet teal/metal/gold, panel audio, tombol berlapis, dan fokus reduced-motion; tetap non-canon.
- [x] Menambah keterbacaan material props reruntuhan melalui layer bayangan, bevel, seam/plate, dan rivet dekoratif; ukuran collision tidak berubah.
- [x] Memoles layout DOM untuk kontrol sentuh pada layar sempit, safe-area inset, dan indikator fokus keyboard.
- [x] Menambahkan skin UI prototype non-canon dengan palet teal/metal/gold, panel audio, tombol berlapis, dan reduced-motion.
- [x] Memusatkan empat variasi material rubble placeholder ke material registry immutable dan pemilihan deterministik; geometri collision tetap tidak berubah.
- [x] Menambahkan E2E untuk memeriksa overflow horizontal dan ukuran target sentuh pada viewport 390px dan 320px (runs #101–#102 telah berhasil penuh).
- [x] Fondasi Battle Prototype side-view non-canon: arena uji, dummy pemain/lawan, gerak horizontal dan lane/depth, serangan berbasis arah/jarak/lane, cooldown, guard, AI mendekat dan menyelaraskan lane, HP HUD, dan keluar kembali ke eksplorasi.
- [x] Battle lane/depth movement dengan batas Y, depth sorting dummy, validasi serangan berdasarkan toleransi lane, dan AI penyelarasan lane; smoke tests ditambahkan.
- [x] Fondasi logika party: roster maksimal 15 (Kaelen + 14 slot ally), maksimal 3 anggota aktif, dan perintah AUTO/ATTACK/DEFEND/FOCUS dengan validasi target; belum terhubung ke simulasi tempur.
- [x] Memperketat normalisasi ID anggota dan validasi target FOCUS agar input kosong/spasi tidak masuk ke state party; menambah tes immutability dan validasi input.
- [x] Memisahkan state input battle dari eksplorasi, menambahkan keyboard global untuk gerak battle dan mereset input saat window kehilangan fokus; kontrol sentuh juga memperbarui state khusus battle.
- [x] Menambahkan jalur keyboard capture dan event Phaser sebagai fallback input battle, serta Touch Events sebagai fallback untuk kontrol sentuh.
- [x] Menambahkan sinkronisasi E2E agar skenario battle menunggu visual dan state scene siap sebelum simulasi input.
- [x] Geometri hitbox/hurtbox terpisah, dodge, dan telegraph tersedia pada battle logic; validasi browser terbaru masih menunggu hasil workflow.
- [ ] Animasi tempur produksi, integrasi party ke battle runtime, save, backend, dan aset visual/audio produksi.

## Deployment
Worker: aetherbound — https://aetherbound.danprap1991.workers.dev
Wrangler menerbitkan hanya folder `public/`. Jangan mengubah proyek undangan pernikahan lama.

## Catatan prototype
Objek, dialog, tugas, arena, dummy karakter, dan angka tempur versi 0.2–0.5 adalah placeholder teknis non-canon. Progres tugas uji hanya tersimpan selama sesi browser. Phaser dimuat melalui CDN. Tidak ada akun atau data pemain.

## Lore
LORE_DATABASE.md adalah ringkasan sumber dan konflik yang belum diputuskan. Jangan mengubah canon tanpa persetujuan.
