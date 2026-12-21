# NEXT TASK — AETHERBOUND

## Milestone terakhir — Multi-Enemy AI Runtime 0.9
Dua musuh kini masing-masing menjalankan gerakan, penyelarasan lane, telegraph, dan cooldown serangan secara independen. Keduanya dapat mengancam pada waktu yang sama; pemilih target tidak menghentikan AI musuh lain. CI run `50726327817` pada commit `5de2fe9`: 42/42 smoke dan 24/24 Chromium E2E lulus. Target acquisition/aggro dinamis terhadap companion belum termasuk fase ini.

## Fondasi sebelumnya — Skill & Ability Runtime 0.8
Arc Pulse kini tersedia sebagai kemampuan aktif pertama: 100 energi, biaya 35, regenerasi 8/detik, damage 38, cooldown 3.2 detik, validasi target/jangkauan/lane, HUD resource, efek visual/audio. Tetap mekanik uji non-canon.

## Fondasi sebelumnya — Multi-Enemy Target Registry 0.7
Battle runtime kini memiliki dua target dummy terdaftar. Target dapat dipilih dari HUD; serangan dan FOCUS diarahkan ke target aktif. Kemenangan baru terjadi setelah semua target dikalahkan. Hanya target terpilih yang menjalankan AI untuk saat ini.
Party logic terhubung ke battle prototype. Runtime memakai Kaelen dan dua companion uji non-canon untuk menguji party aktif tiga anggota tanpa menetapkan karakter cerita baru.

## Implementasi tersedia
- Eksplorasi top-down 3/4: gerak, collision, interaksi, dialog, quest tracker uji.
- Battle side-view: gerak horizontal/lane, attack, guard, dodge, Arc Pulse skill, resource/cooldown, hitbox/hurtbox, telegraph, HP, victory/defeat.
- Party aktif maksimal 3; roster logika maksimal 15 termasuk Kaelen.
- AUTO mengikuti Kaelen lalu engage saat lawan dekat; ATTACK mengejar; DEFEND mengawal dan menyerap sebagian damage; FOCUS menyerang target valid.
- HUD tiga slot party, HP companion, pemilih perintah, target sentuh mobile.
- Registry multi-musuh dua target dummy, pemilih target, visual/HP target aktif, dan syarat victory seluruh musuh kalah.
- Arc Pulse: biaya 35 energi, regenerasi 8/s, damage 38, cooldown 3.2s, range/lane validation, energy HUD, visual pulse, audio cue.
- Audio manager: master/music/ambience/SFX, mute/volume, user-gesture unlock, cue battle/eksplorasi, ambience sintetis terkelola.
- Arena, dummy, dua companion, quest/dialog uji, dan angka tempur tetap placeholder non-canon.

## Validasi terakhir
- GitHub Actions run `50726327817`, commit `5de2fe9`: **42/42 smoke tests** dan **24/24 Chromium E2E** lulus.
- E2E mencakup mobile viewport/touch emulation, D-pad, keyboard lane, attack, guard, dodge, party AI/commands, HP interception, HUD, dan reset command.
- Chromium bukan pengganti uji Android fisik. Audio dispatch bukan bukti speaker fisik terdengar pada semua perangkat.
- Deployment Cloudflare terbaru belum diverifikasi; jangan klaim perubahan sudah live tanpa pemeriksaan deployment.

## Prioritas berikutnya
1. Bangun kerangka skill data-driven untuk beberapa kemampuan mendatang, dengan definisi biaya, cooldown, jangkauan, dan efek yang dapat diuji tanpa Phaser; Arc Pulse saat ini baru satu skill uji.
2. Rancang target acquisition/aggro dinamis antara Kaelen dan companion, termasuk aturan DEFEND/interception tanpa double damage.
3. Rancang pemilihan formasi/anggota aktif setelah data karakter cerita disetujui; jangan menganggap unit uji sebagai rekrutan canon.
4. Rancang save/load dan skema data sebelum backend; progres quest saat ini hanya hidup dalam sesi browser.
5. Lanjutkan animasi, visual, dan audio produksi mengikuti art direction serta pipeline aset yang disetujui.

## Pipeline aset
Spesifikasi tersedia di `ASSET_PIPELINE_SPEC.md`. Belum ada aset produksi yang disetujui/dibuat.

## Batas canon
Arena, NPC, terminal, beacon, dialog, quest, dummy, companion uji, dan angka tempur adalah placeholder teknis. Jangan menetapkan lokasi playable canon, membuat dialog cerita, mengunci balancing, atau mengubah lore tanpa persetujuan.

## Aturan kerja
Kerjakan langsung melalui GitHub bila memungkinkan. Minimalkan tindakan manual. Uji dan perbaiki sendiri sebelum melaporkan perkembangan signifikan. Bedakan pemeriksaan kode, CI browser runtime, uji perangkat fisik, dan deployment.
