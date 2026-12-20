# NEXT TASK — AETHERBOUND

## Milestone terakhir
Fondasi Battle Prototype side-view non-canon sudah ditambahkan sebagai scene Phaser terpisah dari eksplorasi.

## Implementasi battle yang tersedia
- Arena side-view industrial generik dan dua dummy teknis.
- Pergerakan horizontal dan lane/depth (W/S, panah atas/bawah, D-pad sentuh).
- Serangan dengan validasi arah, jangkauan horizontal, toleransi lane, damage, dan cooldown.
- Tombol bertahan untuk mengurangi damage masuk; mendukung tekan/tahan.
- AI dummy lawan mendekati pemain, menyelaraskan lane sebelum menyerang, dan menyerang saat jarak serta lane valid.
- HP bar, status menang/kalah, tombol mulai/keluar.
- Battle logic dipisah ke `public/src/battle-logic.js`, visual scene di `public/src/battle-scene.js`.
- Keluar dari battle mengembalikan game ke ExplorationScene.
- Tombol serang UI kini memproses aksi secara deterministik, bukan hanya mengantre input untuk frame berikutnya.\n- Dodge dengan cooldown dan jendela evasi; telegraph visual sebelum serangan lawan dilepaskan.\n- Geometri hitbox/hurtbox terpisah dari visual Phaser.\n- Modul party logic: roster 15, party aktif 3, perintah AUTO/ATTACK/DEFEND/FOCUS; belum dihubungkan ke battle runtime.

## Validasi terakhir
- Run #145: seluruh workflow berhasil — smoke tests, instalasi Chromium, dan browser E2E.
- Run #143–#144: 12 tes browser lama lulus; tes battle gagal karena serangan UI tidak mengurangi HP sesuai ekspektasi. Jalur serangan tombol telah diperbaiki di commit setelahnya; wajib verifikasi run #145 sebelum menyatakan battle lulus.
- Smoke tests menguji logika helper, bukan browser runtime.
- Playwright CI menguji Chromium desktop/viewport emulasi dan simulasi touchscreen; bukan perangkat Android fisik.
- Jangan menyatakan Cloudflare deployment berhasil tanpa verifikasi deployment tersendiri.

## Prioritas berikutnya
1. Selesaikan dan periksa browser E2E run #145; diagnosis log bila gagal.
2. Tambah E2E untuk kontrol battle di viewport mobile: D-pad bergerak, serang, guard tekan/tahan, dan tombol keluar.
3. Perbaiki model tempur menjadi lane/depth-aware: pemain dan lawan dapat berpindah pada sumbu kedalaman arena, dan serangan hanya mengenai target dalam toleransi lane. Jangan ubah skala dunia eksplorasi.
4. Tambahkan dodge teknis dan telegraph serangan lawan setelah validasi input stabil.
5. Tambahkan hitbox/hurtbox terpisah dari visual dummy dan tes untuk edge/range/lane.
6. Setelah fondasi battle stabil, rancang API party tiga anggota dan perintah taktis tanpa mengunci balancing final atau identitas karakter.
7. Lanjutkan audit visual dan audio; aset final menunggu persetujuan art direction dan pipeline.

## Pipeline aset
Spesifikasi teknis tersedia di `ASSET_PIPELINE_SPEC.md`. Tidak ada aset produksi yang disetujui/dibuat melalui milestone ini.

## Batas canon
Arena, NPC, terminal, beacon, dialog, quest, dummy, dan angka tempur adalah placeholder teknis. Jangan menetapkan lokasi playable canon, membuat dialog cerita, mengunci balancing, atau mengubah lore tanpa persetujuan.

## Aturan kerja
Kerjakan langsung melalui GitHub bila memungkinkan. Minimalkan permintaan tindakan manual. Berikan laporan ketika ada perkembangan signifikan dan jelaskan batas pengujian secara jujur.
