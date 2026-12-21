# AETHERBOUND — AI HANDOVER

## Identitas dan status
- Original Adventure Story RPG; bukan PvP-first.
- Repository: muhdimaspra26-debug/aetherbound (saat ini Public). Branch kerja `feature/combat-effects`; PR #1 menuju `main`, belum di-merge.
- Prototype eksplorasi 0.1–0.4 telah digunakan dan dikonfirmasi berhasil oleh pengguna pada Android.
- Battle prototype 0.5, party runtime 0.6, dan multi-enemy target registry 0.7 dan skill/ability runtime 0.8 tersedia; arena/dummy/companion uji tetap non-canon.
- CI terbaru: run #314 / ID `50751088033`, commit `f9dc2965ed02e565eb5b66c808cf9db4054579a5` — smoke tests 63/63 dan Playwright Chromium E2E 26/26 lulus.

## Dokumen wajib
README.md, PROJECT_STATUS.md, NEXT_TASK.md, GAME_DESIGN.md, LORE_DATABASE.md, TECHNICAL_GUIDE.md.

## Baseline game
- Visual 2.5D HD pixel art; eksplorasi top-down 3/4; battle side-view 2.5D.
- Combat hybrid real-time: AI/perilaku otomatis + perintah taktis/manual.
- Party aktif 3 karakter; roster aliansi maksimal 15 termasuk Kaelen.
- Rekrut sekutu lewat cerita/NPC/quest, bukan gacha karakter.
- Gacha equipment; equipment juga dari drop, crafting, quest, boss.
- Kaelen adaptif, bukan terbaik mutlak.

## Teknologi
- Browser Android/PC; Phaser 3 + JavaScript + HTML5.
- File game di `public/`; Wrangler menerbitkan folder `public/`.
- Cloudflare Worker: `https://aetherbound.danprap1991.workers.dev`.
- GitHub Actions: `.github/workflows/prototype-check.yml`.
- Smoke tests: `tests/prototype-smoke.test.cjs`; browser E2E: `tests/prototype.e2e.spec.cjs`.
- Battle logic: `public/src/battle-logic.js`; party logic: `public/src/party-logic.js`; scene: `public/src/battle-scene.js`; audio: `public/src/audio-manager.js`.

## Status teknis
- Eksplorasi: gerak/collision, interaksi, dialog multi-halaman, quest tracker, environment kit, depth sorting.
- Battle: movement/lane, hitbox/hurtbox, attack, guard, dodge, enemy telegraph/AI, HP/result, SFX.
- Party runtime: Kaelen + dua companion uji non-canon; AUTO follows/regroups then engages, ATTACK pursues, DEFEND escorts/intercepts damage, FOCUS attacks selected target; three-slot HUD and HP bars.
- Multi-enemy: registry dua dummy non-canon, selectedTargetId, target selector, target-specific HP/visual, all-enemies victory condition. state.enemy remains backward-compatible alias. Setiap musuh hidup menjalankan movement/lane alignment/telegraph/attack cooldown independen dan memilih target party hidup secara dinamis. DEFEND memberi aggro bonus dalam radius, target switching memakai hysteresis, dan damage diarahkan ke target aktual. Visual TARGET menandai anggota party yang sedang diincar.
- Skill runtime 0.8 + data-driven ability framework 1.0: registry kemampuan immutable di `public/src/ability-config.js`; Arc Pulse for player; energy 100 max, cost 35, regen 8/s, damage 38, cooldown 3200ms, range 170, validates selected target/lane through hitbox/hurtbox; energy HUD, disabled cooldown button, visual pulse and synthetic SFX. It is a technical test skill, not approved canon/balancing.
- Audio: master/music/ambience/SFX, mute/volume, browser user-gesture unlock, battle/exploration cues, managed synthetic ambience. Browser tests verify state/dispatch, not physical speaker output.
- `test-ally-01` dan `test-ally-02` adalah fixture non-canon, bukan karakter cerita atau rekrutan canon.
- Save/load, backend, final art/animation/audio assets belum dibuat. Registry ability, resource uji, extended multi-enemy AI, dan dynamic aggro sudah tersedia; perluas coverage sebelum menambah kompleksitas.

## Pengujian dan batas
- Run `50731268192` pada commit `68bdcef11bc246e1e4322b638830e09b9db14970`: smoke 47/47, Chromium E2E 25/25.
- E2E mencakup simulasi viewport mobile dan input touchscreen; bukan uji Android fisik.
- Audio dispatch/ambience state teruji otomatis; output speaker fisik belum diverifikasi.
- Jangan menyatakan deployment Cloudflare terbaru berhasil tanpa memeriksa deployment terpisah.

## Cara bekerja
Kerjakan mandiri melalui GitHub bila akses memungkinkan; jalankan tes, perbaiki regresi sendiri, minimalkan permintaan screenshot/pengujian manual, dan berikan laporan perkembangan signifikan saja. Minimalkan permintaan screenshot/pengujian manual. Bedakan pemeriksaan kode, CI browser runtime, uji perangkat fisik, dan deployment. Jangan mengubah lore tanpa persetujuan.

## Lore
Arsip 28 file telah diaudit dan diringkas di `LORE_DATABASE.md`. Season 3 revisi dan Season 4 final diprioritaskan atas draft lama. The Weaver terbaru adalah Bio-Digital Maintenance Unit / Unit 00 - Nexus Custodian. Konflik lore yang belum diputuskan harus tetap terbuka. NFT/marketplace bukan keputusan implementasi game.

## Update 2026-12-21 — verifikasi ability/aggro
- Browser E2E baru: enemy menargetkan companion yang dekat, mengurangi HP companion, membiarkan HP Kaelen tetap, menyimpan `targetId` yang benar, dan menampilkan marker TARGET.
- Run `50731268192` sukses penuh; seluruh 25 E2E dan 47 smoke tests lulus.
- Tidak ada lore/canon yang diubah. Semua unit uji dan angka ability tetap non-canon.
- Batas: ini Chromium CI, bukan Android fisik; belum membuktikan audio speaker atau deployment Cloudflare.

## Update regression tests 2026-12-21 — pending CI
- Ditambahkan smoke tests untuk dua musuh memilih target berbeda dan menyerang Kaelen/companion secara bersamaan, serta reacquisition saat target mati.
- Ditambahkan browser E2E untuk dua musuh menyerang dua anggota party berbeda dalam satu combat step.
- Commit terbaru: `4fb8725ee4e756ffa2312c1d1020c991772760da`.
- Pemeriksaan workflow/status untuk commit tersebut belum mengembalikan run. Jangan mengklaim test baru lulus sebelum ada hasil CI.


## Update Fase 3 dan awal Fase 4 — 2026-12-21
- Branch aktif: `feature/combat-effects`; PR #1 https://github.com/muhdimaspra26-debug/aetherbound/pull/1. Jangan merge sebelum pemilik meninjau dan menyetujui.
- Combat architecture: `combat-actions.js` untuk pure action resolution; `combat-events.js` untuk event derivation; `combat-feedback.js` untuk deskripsi audio/visual; `battle-scene.js` sebagai adapter Phaser.
- Arc Pulse feedback membawa target ID dan efek aktif memiliki lifecycle cleanup yang diuji.
- GitHub Actions run #314 sukses: 63/63 smoke, 26/26 Chromium E2E.
- Fase 3 ditandai selesai pada branch fitur. Fase 4 audit data dimulai; lihat `PHASE4_REVIEW.md`.
- Repo API mengonfirmasi visibility Public. Audit isi/riwayat Git dan secret scan belum selesai. Ada dokumen legacy `AI_HANDOVER.md.` yang stale; jangan gunakan sebagai sumber status aktif.
- Tidak ada lore/canon yang diubah. Companion/dummy/angka Arc Pulse tetap non-canon.
- Batas validasi: CI Chromium bukan Android fisik; output speaker dan deployment Cloudflare belum diverifikasi.


## Status otoritatif terbaru — 2026-12-21, setelah perbaikan Cloudflare Preview

- Branch aktif: `feature/combat-effects`; PR #1 menuju `main`, masih Draft, open, dan belum merged. `main` tidak diubah.
- Commit implementasi `501953726147ca882b668e352a3ceadd7f9cf664` menambahkan `"previews": {}` pada `wrangler.jsonc`, sesuai pesan error aktual `npx wrangler preview`.
- Cloudflare Workers Builds pada commit dokumentasi `3ee90ae0225e96d234894ed8dc7bff363eb15055` selesai success. Komentar Cloudflare menandai PR Preview Deployed pada URL: https://ed492a5f-aetherbound.danpra1991.workers.dev . Ini Preview branch, bukan production URL. Status "Preview URL unavailable" pada payload deployment lama bukan status deployment saat ini; komentar tabel terbaru secara eksplisit menyediakan URL Preview.
- GitHub Actions run #350 / ID `50769730004` pada commit `5019537`: 63/63 smoke dan 26/26 Chromium E2E lulus. Commit dokumentasi `3ee90ae` memicu run baru #351 / ID `50770372560`; smoke lulus, browser E2E masih berjalan pada saat catatan ini ditulis. Jangan menyatakan run #351 selesai sebelum status final.
- Git-history heuristic scanner berjalan dalam workflow dan memindai blobs yang reachable dari refs checkout. Scan ini bukan semantic PII review dan tidak mencakup refs yang tidak di-fetch, format rahasia tak dikenal, atau data yang terpecah antar file.
- Audit runtime assets pada tree saat ini: `public/` berisi HTML, CSS, dan JS; belum ada file image, font, audio, atau spritesheet produksi. Phaser 3.80.1 adalah satu-satunya runtime dependency eksternal yang tampak di `public/index.html`, memakai SHA-384 SRI dan CORS anonymous. Audio saat ini disintesis melalui Web Audio API; belum ada file musik/SFX berlisensi yang di-bundle.
- Repository berstatus Public. Semua konten dan riwayat yang reachable harus dianggap publik. Semantic PII review tetap terbuka; jangan menyimpulkan aman hanya dari heuristic scan.
- Fase 4 tetap 53%. Gate tersisa: semantic PII/ref review, keputusan pemilik atas konflik lore, dan provenance/lisensi aset produksi. Fase 5 tetap ditahan. Uji Android fisik dan output speaker belum diverifikasi.


## Checkpoint CI terbaru — 2026-12-21

- GitHub Actions run #353 / ID `50770926157` pada commit `ef4aca7` selesai **success**. Smoke suite: **63/63**; Chromium Playwright E2E: **26/26**; total **89/89** lulus.
- History heuristic scan pada run ini memeriksa **524 text blobs**, melewati **0** binary dan **0** oversized blobs, serta menemukan **0** pola kredensial dari sembilan keluarga heuristik. Hasil ini bukan semantic PII review dan hanya mencakup blob/ref yang reachable pada checkout.
- Cloudflare Workers Builds pada commit `ef4aca7` berhasil dan PR Preview tersedia di https://c5dbc069-aetherbound.danpra1991.workers.dev . Ini preview branch, bukan bukti production deployment.
- PR #1 tetap Draft, open, dan belum merged; `main` tidak berubah. Fase 4 tetap **53%**; gate semantic PII/ref review, keputusan pemilik atas konflik lore, dan persetujuan publikasi tetap terbuka. Fase 5 tetap ditahan.
- Validasi ini berjalan di Chromium CI; bukan uji Android fisik atau konfirmasi output speaker.


## Checkpoint audit sumber primer — 2026-12-21
- Branch head: `6fd0199e2fb4ae22961276d2df6b48dc0aa24338`; PR #1 Draft/open/unmerged; `main` tidak berubah.
- Run #354: 63/63 smoke, 26/26 Chromium E2E; history scan 528 text blobs, 0 skipped, 0 heuristic findings.
- Cloudflare PR Preview deployed: https://baaf2a7c-aetherbound.danpra1991.workers.dev . Production deployment tidak diverifikasi.
- Audit 43/43 tracked files tidak menemukan pola email/credential yang diuji. Satu keterangan profil pemilik non-gameplay di handover dihapus dari HEAD; riwayat publik mungkin masih menyimpan blob lama. Jangan rewrite history tanpa persetujuan pemilik.
- Pemetaan 24 episode Season 2–3 dan decision docket tersedia. Fase 4 58%; keputusan canon dan publikasi masih menunggu pemilik. Jangan mengubah lore secara sepihak.


## Checkpoint otoritatif terbaru — 2026-12-21, commit 845c6b4

- GitHub Actions run #356 / ID `50778339510`: **success**. Smoke tests **63/63**, Chromium Playwright E2E **26/26**, total **89/89** lulus; 0 smoke test gagal dan 0 dilewati.
- History heuristic scan: **537 text blobs**, 0 binary/oversized skipped, 0 temuan pada sembilan keluarga pola credential. Ini bukan semantic PII review dan hanya mencakup blob yang reachable dari refs checkout.
- Cloudflare Workers Builds untuk head ini sukses; PR Preview terkonfirmasi Deployed: https://8927ad2d-aetherbound.danpra1991.workers.dev . Preview bukan production deployment.
- PR #1 tetap Draft, open, belum merged; branch `feature/combat-effects` berjarak 51 commit di depan dan 0 di belakang `main`. `main` tidak berubah.
- Fase 4 tetap **58%**. Owner decisions D-01–D-17 belum disetujui; tidak ada canon, legacy file, atau Git history yang diubah tanpa persetujuan. Fase 5 tetap ditahan.
- Batas validasi: Chromium CI bukan uji Android fisik; dispatch/state audio bukan bukti keluaran speaker; Preview bukan production deployment.
