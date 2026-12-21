# NEXT TASK — AETHERBOUND

## Milestone terakhir — Multi-Enemy Target Registry 0.7
Battle runtime kini memiliki dua target dummy terdaftar. Target dapat dipilih dari HUD; serangan dan FOCUS diarahkan ke target aktif. Kemenangan baru terjadi setelah semua target dikalahkan. Hanya target terpilih yang menjalankan AI untuk saat ini.
Party logic terhubung ke battle prototype. Runtime memakai Kaelen dan dua companion uji non-canon untuk menguji party aktif tiga anggota tanpa menetapkan karakter cerita baru.

## Implementasi tersedia
- Eksplorasi top-down 3/4: gerak, collision, interaksi, dialog, quest tracker uji.
- Battle side-view: gerak horizontal/lane, attack, guard, dodge, cooldown, hitbox/hurtbox, telegraph, HP, victory/defeat.
- Party aktif maksimal 3; roster logika maksimal 15 termasuk Kaelen.
- AUTO mengikuti Kaelen lalu engage saat lawan dekat; ATTACK mengejar; DEFEND mengawal dan menyerap sebagian damage; FOCUS menyerang target valid.
- HUD tiga slot party, HP companion, pemilih perintah, target sentuh mobile.
- Registry multi-musuh dua target dummy, pemilih target, visual/HP target aktif, dan syarat victory seluruh musuh kalah.
- Audio manager: master/music/ambience/SFX, mute/volume, user-gesture unlock, cue battle/eksplorasi, ambience sintetis terkelola.
- Arena, dummy, dua companion, quest/dialog uji, dan angka tempur tetap placeholder non-canon.

## Validasi terakhir
- GitHub Actions run `50721182322`, commit `b2ef90f`: **38/38 smoke tests** dan **22/22 Chromium E2E** lulus.
- E2E mencakup mobile viewport/touch emulation, D-pad, keyboard lane, attack, guard, dodge, party AI/commands, HP interception, HUD, dan reset command.
- Chromium bukan pengganti uji Android fisik. Audio dispatch bukan bukti speaker fisik terdengar pada semua perangkat.
- Deployment Cloudflare terbaru belum diverifikasi; jangan klaim perubahan sudah live tanpa pemeriksaan deployment.

## Prioritas berikutnya
1. Tambahkan sistem skill/ability dengan resource, cooldown, target rules, dan umpan balik HUD; pisahkan logika dari visual Phaser dan sertakan tes.
2. Perluas AI multi-musuh agar target non-terpilih juga dapat bertindak dengan aturan aggro/telegraph yang jelas.
3. Rancang pemilihan formasi/anggota aktif setelah data karakter cerita disetujui; jangan menganggap unit uji sebagai rekrutan canon.
4. Rancang save/load dan skema data sebelum backend; progres quest saat ini hanya hidup dalam sesi browser.
5. Lanjutkan animasi, visual, dan audio produksi mengikuti art direction serta pipeline aset yang disetujui.

## Pipeline aset
Spesifikasi tersedia di `ASSET_PIPELINE_SPEC.md`. Belum ada aset produksi yang disetujui/dibuat.

## Batas canon
Arena, NPC, terminal, beacon, dialog, quest, dummy, companion uji, dan angka tempur adalah placeholder teknis. Jangan menetapkan lokasi playable canon, membuat dialog cerita, mengunci balancing, atau mengubah lore tanpa persetujuan.

## Aturan kerja
Kerjakan langsung melalui GitHub bila memungkinkan. Minimalkan tindakan manual. Uji dan perbaiki sendiri sebelum melaporkan perkembangan signifikan. Bedakan pemeriksaan kode, CI browser runtime, uji perangkat fisik, dan deployment.
