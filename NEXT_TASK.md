# NEXT TASK — AETHERBOUND

## Milestone terakhir — Ability Framework & Dynamic Enemy Aggro 1.0
- Ability registry data-driven tersedia di `public/src/ability-config.js`; Arc Pulse mengambil biaya, damage, range, cooldown, durasi efek, dan audio cues dari satu konfigurasi.
- Status ability memvalidasi ID kemampuan, target hidup, energi cukup, cooldown, dan jarak sebelum cast.
- Semua musuh hidup menjalankan AI secara independen dan memilih target party hidup (Kaelen atau companion). DEFEND memberi bonus aggro saat companion berada dalam radius; hysteresis mengurangi target switching yang bergetar.
- Serangan musuh diarahkan ke target aktual. Guard interception tetap berlaku saat Kaelen menjadi target; dodge hanya menghindari serangan yang memang menargetkan Kaelen.
- Visual TARGET muncul pada anggota party yang sedang diincar.
- CI run `50731268192`, commit `68bdcef11bc246e1e4322b638830e09b9db14970`: **47/47 smoke** dan **25/25 Chromium E2E** lulus.

## Fondasi sebelumnya — Multi-Enemy AI Runtime 0.9
Dua musuh bergerak, menyelaraskan lane, melakukan telegraph, dan menyerang secara independen. Target acquisition kini sudah diperluas ke anggota party, bukan hanya Kaelen.

## Fondasi sebelumnya — Skill & Ability Runtime 0.8
Arc Pulse adalah kemampuan aktif uji pertama: energi maksimum 100, biaya 35, regenerasi 8/detik, damage 38, cooldown 3.2 detik, range 170, validasi target/jangkauan/lane, HUD, efek visual dan audio sintetis. Bukan canon atau balancing final.

## Fondasi sebelumnya — Multi-Enemy Target Registry 0.7
Dua target dummy terdaftar; target dapat dipilih dari HUD; serangan pemain dan FOCUS diarahkan ke target aktif; kemenangan baru terjadi setelah semua target dikalahkan. `state.enemy` tetap alias kompatibilitas untuk target terpilih.

## Implementasi tersedia
- Eksplorasi top-down 3/4: gerak, collision, interaksi, dialog, quest tracker uji, environment kit, depth sorting.
- Battle side-view: gerak horizontal/lane, attack, guard, dodge, hitbox/hurtbox, telegraph, HP, victory/defeat.
- Party aktif maksimal 3; roster logika maksimal 15 termasuk Kaelen.
- AUTO mengikuti Kaelen lalu engage; ATTACK mengejar; DEFEND mengawal/intercept; FOCUS menyerang target terpilih.
- HUD tiga slot party, HP companion, pemilih perintah dan target sentuh mobile.
- Dua musuh uji dengan AI independen dan target acquisition dinamis.
- Ability registry terpusat; Arc Pulse mengonsumsi energi, memberikan damage, cooldown, visual pulse, dan audio cue.
- Audio manager: master/music/ambience/SFX, mute/volume, user-gesture unlock, cue battle/eksplorasi, ambience sintetis.
- Arena, dummy, dua companion, quest/dialog uji, dan angka tempur tetap placeholder non-canon.

## Validasi terakhir
- GitHub Actions run `50731268192`, commit `68bdcef11bc246e1e4322b638830e09b9db14970`: **47/47 smoke tests** dan **25/25 Chromium E2E** lulus.
- E2E terbaru secara khusus membuktikan enemy aggro memilih companion terdekat, companion kehilangan HP, HP Kaelen tidak berubah, targetId benar, dan marker TARGET terlihat.
- E2E juga mencakup mobile viewport/touch emulation, D-pad, keyboard lane, attack, guard, dodge, party commands, multi-enemy AI, Arc Pulse, dan victory condition.
- Chromium bukan pengganti uji Android fisik. Audio dispatch bukan bukti speaker fisik terdengar pada semua perangkat.
- Deployment Cloudflare terbaru belum diverifikasi; jangan klaim perubahan sudah live tanpa pemeriksaan deployment.

## Prioritas berikutnya
1. Jalankan/verifikasi CI untuk regression coverage terbaru: target mati, dua musuh memilih target party berbeda dalam satu combat step (smoke + browser E2E); lanjutkan test pergantian aggro antar companion.
2. Perluas ability framework dengan beberapa ability teknis uji (tanpa mengunci lore/balancing) dan validasi input/efek agar tiap ability punya perilaku yang teruji.
3. Pisahkan sistem combat action/effect dari Phaser scene agar lebih mudah diuji dan kelak diganti aset produksi.
4. Rancang save/load dan skema data sebelum backend; progres quest saat ini hanya hidup dalam sesi browser.
5. Lanjutkan animasi, visual, dan audio produksi mengikuti art direction serta pipeline aset yang disetujui.

## Pipeline aset
Spesifikasi tersedia di `ASSET_PIPELINE_SPEC.md`. Belum ada aset produksi yang disetujui/dibuat.

## Batas canon
Arena, NPC, terminal, beacon, dialog, quest, dummy, companion uji, dan angka tempur adalah placeholder teknis. Jangan menetapkan lokasi playable canon, membuat dialog cerita, mengunci balancing, atau mengubah lore tanpa persetujuan.

## Aturan kerja
Kerjakan langsung melalui GitHub bila memungkinkan. Minimalkan tindakan manual. Uji dan perbaiki sendiri sebelum melaporkan perkembangan signifikan. Bedakan pemeriksaan kode, CI browser runtime, uji perangkat fisik, dan deployment.


## Sistem fase kerja baru — 2026-12-21
Dokumen fase dan review gate: [DEVELOPMENT_PHASES.md](DEVELOPMENT_PHASES.md).

- Fase 0 (fondasi proyek): selesai.
- Fase 1 (eksplorasi): fondasi prototype selesai; uji Android awal pernah dikonfirmasi pengguna.
- Fase 2 (combat & party): fondasi battle, party, skill, multi-enemy AI, dan dynamic aggro tersedia; angka/unit uji tetap non-canon.
- Fase 3 (stabilitas arsitektur): sedang berjalan. Combat event derivation sudah dipisah ke modul pure; lanjutkan pemisahan action resolution dan effect/presentation.
- Fase 4 (review data menyeluruh): wajib dilakukan di akhir Fase 3 dan sebelum produksi visual/audio skala penuh. Audit lore, desain, dokumen, kode, schema/data, aset/lisensi, dependency, dan keamanan repository.
- Fase 5 (produksi visual/audio), Fase 6 (konten & persistensi), Fase 7 (release readiness): belum dimulai.

## Validasi terbaru
GitHub Actions run #296 (50744874653), commit 2d9156d6511db983e38cc5e4d14fba8dc4e431c5: 54/54 smoke tests dan 26/26 Chromium E2E lulus, 0 gagal. Browser E2E bukan uji Android fisik; output speaker dan deployment Worker belum diverifikasi.

## Public repository
Repository saat ini masih Private. Standard GitHub-hosted runner seperti ubuntu-24.04 gratis untuk repository publik, tetapi public visibility membuka kode dan riwayat Git. Selesaikan public/security checklist di DEVELOPMENT_PHASES.md sebelum mengubah visibility. Pengubahan visibility harus dilakukan pemilik repo melalui GitHub Settings karena koneksi GitHub yang tersedia di sesi ini hanya menyediakan pembacaan dan perubahan file, bukan endpoint administrasi visibility.

## Prioritas berikutnya
1. Lanjutkan Fase 3: pisahkan combat action resolution dan effect/presentation dari Phaser scene; tambah unit test deterministik.
2. Pertahankan CI hijau untuk setiap perubahan dan sinkronkan status dokumentasi.
3. Setelah Fase 3 stabil, mulai Fase 4 review seluruh data sebelum produksi aset.
4. Jalankan security/publication audit sebelum repository dijadikan Public.


## Checkpoint kerja — 2026-12-22

- PR #4 modular asset packages telah merge ke main.
- PR #2 visual production pipeline dan PR #3 audio production pipeline telah merge ke main. Keduanya hanya menambahkan brief/template dan belum menyediakan aset produksi.
- PR #5 asset runtime adapters masih tertahan: branch tertinggal 16 commit dari main, Cloudflare build terakhir Failed / Not deployed, dan tidak ada GitHub Actions run yang terkonfirmasi pada head terakhir. Sinkronisasi dan diagnosis build diperlukan.
- PR #1 combat effects masih Draft/open dan perlu disinkronkan terhadap main setelah merge PR lain sebelum dapat dievaluasi untuk merge.
- Fase 4 tetap terbuka pada estimasi terakhir 58%. D-01–D-16 dan audit semantic PII/publication masih membutuhkan tindak lanjut; D-17 (repository Public) telah diputuskan pemilik.
- Jangan memulai impor aset produksi besar sebelum gate Phase 4 ditutup. Gunakan brief visual/audio yang sudah tersedia sebagai pedoman, bukan klaim bahwa aset final telah dibuat.
