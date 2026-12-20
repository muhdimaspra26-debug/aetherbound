# NEXT TASK — AETHERBOUND

## Milestone terakhir
UI gameplay penting sudah dipindahkan dari teks kanvas Phaser ke DOM overlay responsif. GitHub Actions run #130 berhasil penuh: smoke tests, instalasi Chromium, dan seluruh browser E2E, termasuk tes UI mobile.

## Perubahan terbaru
- Dialog NPC, quest tracker, dan prompt interaksi kini dirender sebagai elemen DOM yang tidak ikut mengecil bersama kanvas 960×540.
- CSS mengatur tipografi, panel, wrapping, dan batas scroll untuk layar sempit.
- Dialog menyembunyikan prompt saat aktif dan mengembalikannya saat ditutup.
- Pengujian E2E memeriksa ukuran font pada viewport 390px, overlay, dan interaksi NPC.
- Run #130: smoke tests, Chromium install, dan browser E2E berhasil.
- Semua tampilan dan konten masih prototype non-canon; tidak ada perubahan lore, world config, collision, atau gameplay.

## Tugas berikutnya
1. Perluas pengujian UI ke viewport 320px, 390px, tablet, dan landscape; cek overflow, keterpotongan dialog, serta benturan visual antara quest panel dan prompt.
2. Audit aksesibilitas dialog: urutan fokus keyboard, semantik dialog, dan pengumuman perubahan halaman tanpa mengganggu kontrol permainan.
3. Evaluasi layout overlay di desktop dan layar pendek; pertahankan dunia game dan koordinat logis 960×540.
4. Setelah UI responsif stabil, mulai prototipe kerangka battle side-view sebagai eksperimen teknis non-canon, tanpa menetapkan angka balancing atau lore baru.
5. Terapkan manifest dan loader aset setelah aset produksi pertama disetujui.

## Pipeline aset
Spesifikasi teknis awal tersedia di `ASSET_PIPELINE_SPEC.md`: struktur source/runtime, naming/versioning, manifest provenance/lisensi, format ekspor sprite/audio, pivot dan collision bounds, loading/performance, serta acceptance checklist. Dokumen ini belum menyetujui atau membuat aset produksi.

## Batas canon
Arena, NPC, terminal, beacon, dialog, tugas uji, dan seluruh detail environment saat ini adalah placeholder teknis. Jangan menetapkan lokasi playable canon, membuat dialog cerita, atau mengubah lore tanpa persetujuan.

## Batas validasi
Smoke tests memeriksa struktur, sintaks, helper, dan mock konstruksi Phaser. Playwright menguji browser Chromium desktop/viewport emulasi dan simulasi touchscreen di CI; ini bukan pengujian perangkat Android fisik. Jangan menyatakan deployment Cloudflare berhasil tanpa verifikasi deployment tersendiri.

## Aturan kerja
Kerjakan langsung melalui GitHub bila memungkinkan. Minimalkan permintaan tindakan manual. Berikan laporan ketika ada perkembangan signifikan dan jelaskan batas pengujian secara jujur.
