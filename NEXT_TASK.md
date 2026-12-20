# NEXT TASK — AETHERBOUND

## Milestone terakhir
Fondasi party logic telah diperketat: ID rekrut dinormalisasi, target FOCUS wajib berupa ID non-kosong, dan pembaruan state diuji immutable. Battle Prototype tetap non-canon dan terpisah dari eksplorasi.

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
- Run #160: smoke tests dan instalasi Chromium berhasil; browser E2E menghasilkan 13 lulus dan 3 gagal.
- Regresi yang perlu diperbaiki: D-pad sentuh battle tidak menggerakkan pemain, input keyboard untuk lane tidak mengubah Y, dan telegraph serangan lawan tidak terinisiasi pada skenario E2E dodge.
- Run #145 adalah validasi penuh terakhir; jangan menganggap run #160 lulus.
- Smoke tests menguji logika helper, bukan browser runtime.
- Playwright CI menguji Chromium desktop/viewport emulasi dan simulasi touchscreen; bukan perangkat Android fisik.
- Jangan menyatakan Cloudflare deployment berhasil tanpa verifikasi deployment tersendiri.

## Prioritas berikutnya
1. Diagnosis dan perbaiki tiga kegagalan browser E2E run #160 (D-pad, lane keyboard, telegraph dodge); pertahankan tes yang benar-benar menguji input browser.
2. Jalankan ulang seluruh workflow hingga smoke, Chromium, dan E2E lulus.
3. Integrasikan party roster/active slots ke battle runtime setelah input battle stabil, termasuk perilaku AUTO/ATTACK/DEFEND/FOCUS yang dapat diuji.
4. Tambahkan E2E party HUD dan perintah taktis pada viewport mobile.
5. Lanjutkan audit visual/audio; aset final menunggu persetujuan art direction dan pipeline.

## Pipeline aset
Spesifikasi teknis tersedia di `ASSET_PIPELINE_SPEC.md`. Tidak ada aset produksi yang disetujui/dibuat melalui milestone ini.

## Batas canon
Arena, NPC, terminal, beacon, dialog, quest, dummy, dan angka tempur adalah placeholder teknis. Jangan menetapkan lokasi playable canon, membuat dialog cerita, mengunci balancing, atau mengubah lore tanpa persetujuan.

## Aturan kerja
Kerjakan langsung melalui GitHub bila memungkinkan. Minimalkan permintaan tindakan manual. Berikan laporan ketika ada perkembangan signifikan dan jelaskan batas pengujian secara jujur.
