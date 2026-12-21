# AETHERBOUND — AI HANDOVER

## Identitas dan status
- Original Adventure Story RPG; bukan PvP-first.
- Repository: muhdimaspra26-debug/aetherbound, branch `main`.
- Prototype eksplorasi 0.1–0.4 telah digunakan dan dikonfirmasi berhasil oleh pengguna pada Android.
- Battle prototype 0.5, party runtime 0.6, dan multi-enemy target registry 0.7 dan skill/ability runtime 0.8 tersedia; arena/dummy/companion uji tetap non-canon.
- CI terbaru: run `50726327817`, commit `5de2fe9` — smoke tests 42/42 dan Playwright Chromium E2E 24/24 lulus.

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
- Multi-enemy: registry dua dummy non-canon, selectedTargetId, target selector, target-specific HP/visual, all-enemies victory condition. state.enemy remains backward-compatible alias. Setiap musuh hidup menjalankan movement/lane alignment/telegraph/attack cooldown independen. Target acquisition dinamis terhadap companion belum ada; musuh saat ini mengejar Kaelen.
- Skill runtime 0.8: Arc Pulse for player; energy 100 max, cost 35, regen 8/s, damage 38, cooldown 3200ms, range 170, validates selected target/lane through hitbox/hurtbox; energy HUD, disabled cooldown button, visual pulse and synthetic SFX. It is a technical test skill, not approved canon/balancing.
- Audio: master/music/ambience/SFX, mute/volume, browser user-gesture unlock, battle/exploration cues, managed synthetic ambience. Browser tests verify state/dispatch, not physical speaker output.
- `test-ally-01` dan `test-ally-02` adalah fixture non-canon, bukan karakter cerita atau rekrutan canon.
- Save/load, backend, skill/resource system, extended multi-enemy AI, data-driven ability framework, final art/animation/audio assets belum dibuat.

## Pengujian dan batas
- Run `50726327817` pada commit `5de2fe9`: smoke 42/42, Chromium E2E 24/24.
- E2E mencakup simulasi viewport mobile dan input touchscreen; bukan uji Android fisik.
- Audio dispatch/ambience state teruji otomatis; output speaker fisik belum diverifikasi.
- Jangan menyatakan deployment Cloudflare terbaru berhasil tanpa memeriksa deployment terpisah.

## Cara bekerja
Pemilik pemula, menggunakan Android dan memiliki kuota lampiran terbatas. Kerjakan mandiri melalui GitHub, jalankan tes, perbaiki regresi sendiri, dan berikan laporan perkembangan signifikan saja. Minimalkan permintaan screenshot/pengujian manual. Bedakan pemeriksaan kode, CI browser runtime, uji perangkat fisik, dan deployment. Jangan mengubah lore tanpa persetujuan.

## Lore
Arsip 28 file telah diaudit dan diringkas di `LORE_DATABASE.md`. Season 3 revisi dan Season 4 final diprioritaskan atas draft lama. The Weaver terbaru adalah Bio-Digital Maintenance Unit / Unit 00 - Nexus Custodian. Konflik lore yang belum diputuskan harus tetap terbuka. NFT/marketplace bukan keputusan implementasi game.
