# NEXT TASK — AETHERBOUND

## Milestone terakhir
Environment kit telah diperkuat dan seluruh pemeriksaan sampai run #118 berhasil. Run #119 sedang memvalidasi pemisahan factory rubble; run #120 memvalidasi tes regresi factory tersebut.

## Perubahan terbaru
- Run #115–#118 berhasil penuh: smoke tests, instalasi Chromium, dan browser E2E.
- Registry material rubble menangani indeks negatif, desimal, NaN, dan Infinity secara deterministik.
- Factory `createRubbleProp` dipisahkan dari `drawTestEnvironment`, sehingga props rubble dapat digunakan ulang tanpa mengubah collision.
- Regression test membangun environment melalui mock Phaser dan menguji factory rubble secara mandiri: enam layer visual, posisi, dan depth.
- Environment tetap placeholder teknis non-canon.

## Tugas berikutnya
1. Verifikasi run #119–#122 sampai seluruh browser E2E selesai.
2. Audit runtime Chromium untuk keterbacaan props, depth sorting, dialog, dan UI pada viewport sempit.
3. Evaluasi apakah helper lantai, detail lantai, dan lampu benar-benar dibutuhkan; hindari modularisasi tanpa manfaat reuse/testability.
4. Terapkan manifest dan loader aset setelah aset pertama yang disetujui tersedia.
5. Setelah eksplorasi stabil, rancang kerangka presentasi battle side-view tanpa menetapkan angka balancing atau lore baru.

## Pipeline aset
Spesifikasi teknis awal telah dibuat di `ASSET_PIPELINE_SPEC.md`: struktur source/runtime, naming/versioning, manifest provenance/lisensi, format ekspor sprite/audio, pivot dan collision bounds, loading/performance, serta acceptance checklist. Dokumen ini belum menyetujui atau membuat aset produksi.

## Batas canon
Arena, NPC, terminal, beacon, dialog, tugas uji, dan seluruh detail environment saat ini adalah placeholder teknis. Jangan menetapkan lokasi playable canon, membuat dialog cerita, atau mengubah lore tanpa persetujuan.

## Batas validasi
Smoke tests memeriksa struktur, sintaks, helper, dan mock konstruksi Phaser. Playwright menguji browser Chromium desktop/viewport emulasi dan simulasi touchscreen di CI; ini bukan pengujian perangkat Android fisik. Jangan menyatakan deployment Cloudflare berhasil tanpa verifikasi deployment tersendiri.

## Aturan kerja
Kerjakan langsung melalui GitHub bila memungkinkan. Minimalkan permintaan tindakan manual. Laporkan implementasi dan batas pengujian secara jujur.
