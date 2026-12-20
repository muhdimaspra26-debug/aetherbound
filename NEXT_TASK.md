# NEXT TASK — AETHERBOUND

## Milestone terakhir
Prototype 0.4 dan fondasi audio telah dikembangkan. Smoke tests Node.js berhasil pada GitHub Actions run #69. Fondasi Playwright Chromium E2E telah ditambahkan untuk boot Phaser, gerak keyboard, dialog/interaksi NPC, dan kontrol audio.

## Tugas berikutnya
1. Verifikasi workflow GitHub Actions terbaru: instalasi dependensi, Chromium, smoke tests, dan Playwright E2E.
2. Perbaiki kegagalan E2E bila ada, lalu pastikan tes stabil tanpa bergantung pada input manual.
3. Setelah browser CI lolos, audit visual/runtime Android dan PC; tetap bedakan hasil CI browser dari pengujian perangkat fisik.
4. Setelah fondasi runtime stabil, siapkan pipeline aset audio berlisensi. Jangan menambahkan musik/ambience final sebelum arahan produksi disetujui.

## Batas canon
Arena, NPC, terminal, beacon, dialog, dan tugas uji saat ini adalah placeholder teknis. Jangan menetapkan lokasi playable canon atau membuat dialog cerita baru sebelum sumber lore yang relevan dipastikan.

## Batas validasi
Smoke tests memeriksa struktur, sintaks, dan logika helper. Playwright menguji browser Chromium desktop di CI, bukan Android fisik. Jangan klaim runtime perangkat berhasil hanya dari tes statis atau CI.

## Aturan
Kerjakan langsung melalui GitHub bila memungkinkan. Minimalkan permintaan screenshot dan tindakan manual. Laporkan pekerjaan dan batas pengujiannya secara jujur.
