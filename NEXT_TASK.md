# NEXT TASK — AETHERBOUND

## Milestone terakhir
Playwright Chromium E2E run #79 berhasil, termasuk boot Phaser, gerak keyboard, NPC/dialog/quest, dan kontrol audio. Cakupan E2E baru ditambahkan untuk collision obstacle, batas arena, penguncian gerak saat dialog, serta kontrol arah pada viewport berukuran mobile; hasil workflow untuk penambahan tersebut masih menunggu verifikasi.

## Tugas berikutnya
1. Verifikasi workflow terbaru untuk seluruh tes smoke dan Playwright; perbaiki kegagalan berdasarkan log aktual.
2. Jika CI lolos, lanjutkan audit visual/runtime pada viewport desktop dan mobile Chromium.
3. Rencanakan validasi Android fisik hanya bila benar-benar diperlukan; jangan menyamakan viewport mobile Chromium dengan perangkat Android.
4. Setelah fondasi runtime stabil, siapkan pipeline aset audio berlisensi. Jangan menambahkan musik/ambience final sebelum arahan produksi disetujui.

## Batas canon
Arena, NPC, terminal, beacon, dialog, dan tugas uji saat ini adalah placeholder teknis. Jangan menetapkan lokasi playable canon atau membuat dialog cerita baru sebelum sumber lore yang relevan dipastikan.

## Batas validasi
Smoke tests memeriksa struktur, sintaks, dan logika helper. Playwright menguji browser Chromium desktop/viewport emulasi di CI, bukan Android fisik. Jangan klaim runtime perangkat berhasil hanya dari tes statis atau CI.

## Aturan
Kerjakan langsung melalui GitHub bila memungkinkan. Minimalkan permintaan screenshot dan tindakan manual. Laporkan pekerjaan dan batas pengujiannya secara jujur.
