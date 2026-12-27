# PROJECT STATUS — AETHERBOUND

## Checkpoint otoritatif — 2026-12-27

Bagian ini adalah status terbaru yang berlaku. Checkpoint 2026-12-23 dan entri milestone di bawahnya dipertahankan sebagai riwayat.

- **Main:** `5982cbf95eb7115846c41baa1443c0467a2dd257`; PR #44 (real companion guard interception regression coverage) sudah merged.
- **Main CI run #628:** **122/122 Node smoke tests** dan **38/38 Chromium E2E** lulus; reachable-history audit dan modular asset validation juga lulus.
- **Cloudflare Workers build:** check untuk commit main yang sama selesai **success**. Ini membuktikan build, bukan verifikasi independen endpoint/runtime produksi.
- **PR #45:** auto-advance target setelah musuh tumbang masih terbuka dan belum merged; current-head E2E perlu lulus sebelum integrasi.
- **Aset:** 7 manifest; 10 visual records berstatus `proposed` di empat manifest visual, 0 approved, 0 integrated. Tiga manifest audio masih kosong. Tidak ada kandidat yang boleh dianggap runtime-loadable atau cleared for redistribution.
- **Phase 4: 60%.** Phase 5 tetap diblokir. D-17 Public selesai; D-01–D-14 owner-dependent; D-15 rewrite sejarah Git dan D-16 disposisi file legacy root memerlukan persetujuan eksplisit.
- **Gate terbuka:** semantic PII/publication review, provenance dan hak redistribusi aset, keputusan pemilik, serta verifikasi endpoint/runtime produksi independen.
- **Batas file:** `index.html`, `src/main.js`, dan `style.css` di root tidak dipindah atau dihapus. Tidak ada canon/lore yang diubah.

## Checkpoint historis — 2026-12-23

Bagian ini adalah status terbaru yang berlaku. Entri milestone bertanggal lebih lama di bawahnya dipertahankan sebagai riwayat, bukan status terkini.

- **Main:** `9518cb961de70c3475b168306959ea0ee7e0bfcd` (PR #23 proposal registri S2–S3 telah merged setelah PR #22).
- **Post-merge main CI:** run #519 / ID `51131539668` setelah PR #20, run #522 / ID `51134086051` setelah PR #22, dan run #532 / ID `51136508757` setelah PR #23 semuanya selesai **success**. Setiap snapshot tervalidasi dengan 95/95 Node smoke tests, 28/28 Chromium E2E, reachable-history audit, dan modular asset validation.
- **Integrasi yang sudah merged:** PR #13, #14, #16, #17, #18, #20, #22, dan #23. PR #1 dan #5 ditutup sebagai superseded; PR #15 ditutup stale setelah scanner dipindahkan selektif ke PR #17; PR #19 ditutup karena guard test yang diusulkan redundan.
- **PR #20:** Decision Consolidation merged melalui squash pada `e5a2dd6c8bd4c0f1457bb6adced22a10acce75fd`; run #515 / ID `51130884762` sukses penuh.
- **PR #21:** refresh dokumentasi Phase 4, current head `de9371726e43a5fd9a2d02f0f29da620c5227c0a`, lulus run #534 / ID `51136718843`; reachable-history audit, modular asset validation, 95/95 Node smoke tests, dan 28/28 Chromium E2E semuanya sukses. Menunggu review akhir integrasi setelah penyelarasan base.
- **PR #22:** proposal editorial Bab 09 The Weaver merged pada `f90a3d9e423a19b731e7291dc5a6a4138b61afff`; head CI run #518 sukses. Proposal tidak mengubah naskah sumber atau canon.
- **PR #23:** proposal registri entitas/lokasi S2–S3 merged pada `9518cb961de70c3475b168306959ea0ee7e0bfcd`; head CI run #529 sukses. D-13 tetap owner-dependent; proposal tidak mengubah canon.
- **Phase 4: 60%.** Tidak ada kenaikan otomatis dari PR dokumentasi. Phase 5 tetap diblokir sampai exit criteria Phase 4 ditutup.
- **Keputusan:** D-01–D-14 masih memerlukan pilihan pemilik karena menyentuh canon/arah produk; D-15 (rewrite sejarah Git) dan D-16 (disposisi file legacy root) memerlukan persetujuan eksplisit karena destruktif; D-17 selesai — repository tetap Public.
- **Aset produksi:** tujuh manifest runtime masih kosong; belum ada aset final terdaftar. Placeholder/procedural visuals dan Web Audio synthesis bukan aset produksi.
- **Publikasi:** semantic PII review atas seluruh historical public content/reachable refs belum selesai. Heuristic scanner bukan clearance semantik.
- **Deployment:** endpoint/runtime produksi Cloudflare belum diverifikasi secara independen. Build/Preview CI tidak membuktikan produksi live.
- **Validasi perangkat:** Chromium E2E bukan pengujian Android fisik; audio dispatch bukan bukti speaker fisik.


**Status umum:** Eksplorasi 0.4, battle prototype 0.5, audio prototype, party runtime 0.6, multi-enemy target registry 0.7, skill runtime 0.8, multi-enemy AI 0.9, data-driven ability framework, dan dynamic enemy aggro telah diimplementasikan. Dua companion dan dua musuh adalah fixture uji non-canon. CI run `50731268192`, commit `68bdcef`: smoke tests **47/47** dan browser E2E Chromium **25/25** lulus.
**Branch:** main
**Target:** Browser Android dan PC

## Milestone selesai
- [x] Prototype 0.1: game termuat, kontrol sentuh, interaksi penanda.
- [x] Prototype 0.2: interaksi reusable, NPC/terminal/penanda uji, dialog multi-halaman.
- [x] Prototype 0.3: tracker tiga objektif eksplorasi.
- [x] Prototype 0.4: collision terhadap delapan reruntuhan.
- [x] Pengguna mengonfirmasi fitur 0.1–0.4 berjalan pada Android.
- [x] Menambahkan Node.js smoke tests dan GitHub Actions workflow untuk push/PR ke main.
- [x] Memisahkan perhitungan gerak/collision dan progres quest ke `public/src/game-logic.js` agar dapat diuji tanpa browser.
- [x] Menambahkan unit test untuk batas arena, collision, normalisasi diagonal, dan progres quest.
- [x] Memisahkan perpindahan halaman dialog dan pemilihan target interaksi terdekat ke helper yang dapat diuji.
- [x] Memperbaiki normalisasi gerak diagonal agar hanya dilakukan sekali.
- [x] Menambahkan regression test untuk target prompt interaksi dan normalisasi diagonal.
- [x] Menambahkan `VISUAL_AUDIO_PRODUCTION_PLAN.md` sebagai rencana produksi tanpa mengubah canon.
- [x] Memisahkan konfigurasi dunia eksplorasi ke `public/src/world-config.js`: ukuran 960×540, grid referensi 48 unit, batas arena, titik awal, obstacle, lampu, dan urutan depth layer.
- [x] Menerapkan depth sorting berbasis posisi Y untuk pemain dan objek interaktif; UI/dialog berada pada layer terpisah di atas dunia.
- [x] Menambahkan regression test untuk konfigurasi grid, urutan layer, dan pemuatan modul konfigurasi.
- [x] Menambahkan environment kit modular non-canon di `public/src/environment-kit.js` untuk lantai/grid, reruntuhan sebagai props terpisah, dan lampu animasi.
- [x] Memindahkan render dekorasi arena dari scene utama ke environment kit; data obstacle/lampu tetap berasal dari konfigurasi dunia.
- [x] Memperbaiki layer marker interaksi dan seluruh elemen dialog agar memakai depth token yang konsisten.
- [x] Menambahkan offset depth berbasis titik kaki/bagian terbawah visual untuk pemain, reruntuhan, NPC, terminal, dan beacon.
- [x] Menambahkan empat variasi bentuk/material dekorasi reruntuhan secara deterministik; seluruhnya tetap placeholder non-canon.
- [x] Menambahkan smoke assertions untuk render depth anchor dan variasi props.
- [x] Menambahkan `public/src/audio-manager.js` dengan bus master/music/ambience/SFX, pengaturan volume, mute, dan fallback senyap saat Web Audio tidak tersedia.
- [x] Mengaktifkan audio hanya setelah input pengguna agar mematuhi kebijakan autoplay browser.
- [x] Menambahkan kontrol mute dan slider volume master pada antarmuka; audio uji berupa nada sintetis singkat hanya untuk interaksi.
- [x] Menghubungkan satu instance audio manager ke scene dan kontrol UI; menambahkan test untuk fallback, unlock, pembatasan volume, mute, dan pemutaran nada.
- [x] Menambahkan efek suara battle (attack, dodge, guard, hit, telegraph, victory/defeat) dan eksplorasi (interaksi, dialog, objektif).
- [x] Menambahkan ambience industrial sintetis terkelola; audio opt-in, tidak berjalan ganda, dan berhenti saat mute.
- [x] Memverifikasi GitHub Actions run #68 dan #69: smoke tests Node.js berhasil.
- [x] Menambahkan Playwright 1.56.1 sebagai dev dependency dan konfigurasi Chromium.
- [x] Menambahkan server statis lokal khusus tes browser.
- [x] Menambahkan E2E untuk boot Phaser, gerak keyboard, interaksi NPC/dialog/objektif, serta mute dan volume audio.
- [x] Memperbarui workflow GitHub Actions agar memasang Chromium dan menjalankan E2E setelah smoke tests.

## Milestone terbaru — Multi-Enemy Target Registry 0.7
- [x] Battle state memiliki registry dua target dummy non-canon dengan selectedTargetId.
- [x] state.enemy dipertahankan sebagai alias kompatibilitas untuk target terpilih.
- [x] Pemilih target HUD mengubah target aktif; HP/label dan visual mengikuti target terpilih.
- [x] Serangan pemain dan perintah FOCUS party diarahkan ke target aktif.
- [x] Encounter hanya menang setelah seluruh musuh dikalahkan.
- [x] Dua musuh divisualisasikan terpisah. Hanya target terpilih yang menjalankan AI pada prototipe ini.
- [x] Tes regresi kompatibilitas target tunggal, registry, target switching, HUD, dan victory.
- [x] CI run 50721182322, commit b2ef90f: smoke 38/38, Playwright Chromium E2E 22/22 lulus.

## Milestone selesai — Multi-Enemy AI Runtime 0.9
- [x] Setiap musuh hidup menjalankan movement, penyelarasan lane, telegraph, dan cooldown serangannya sendiri.
- [x] Telegraph dua musuh dapat aktif bersamaan dan setiap serangan diselesaikan satu kali per siklus.
- [x] Musuh yang bukan target terpilih tetap bertindak; pemilihan target hanya mengarahkan serangan ofensif pemain/party.
- [x] Regression test logika dan browser memeriksa telegraph serta serangan independen dua musuh.
- [x] CI run `50726327817`, commit `5de2fe9`: smoke 42/42 dan Playwright Chromium E2E 24/24 lulus.

**Batas fase:** pemilihan aggro dinamis terhadap anggota party (target acquisition) belum dibuat; saat ini musuh mengejar Kaelen dan mekanik DEFEND tetap membagi damage sesuai aturan prototipe.

## Milestone terbaru — Skill & Ability Runtime 0.8
- [x] Menambahkan Arc Pulse sebagai kemampuan aktif pertama untuk Kaelen, tetap sebagai mekanik uji non-canon.
- [x] Resource energi maksimum 100; biaya 35; regenerasi 8 per detik.
- [x] Damage skill 38 pada target terpilih, dengan pemeriksaan arah, jangkauan, dan lane melalui geometri hitbox/hurtbox.
- [x] Cooldown 3.2 detik; cast gagal jika energi kurang, cooldown aktif, target kalah, atau target di luar jangkauan.
- [x] HUD energi, angka resource, status cooldown, tombol skill yang disable saat belum siap.
- [x] Efek pulse visual dan cue audio sintetis.
- [x] Tes logika untuk biaya, damage, regenerasi, cooldown, dan energi kurang; E2E tombol, damage, resource, cooldown, dan efek.
- [x] CI run 50723225163, commit fad1ad8: smoke 40/40 dan Playwright Chromium E2E 23/23 lulus.

## Validasi otomatis
Workflow `.github/workflows/prototype-check.yml` menjalankan:
1. `npm run test:smoke` — tes struktur, sintaks, dan logika helper dengan Node.js.
2. `npm run test:e2e` — uji browser Chromium menggunakan Playwright.
**Validasi terbaru:** Run `50731268192` (commit `68bdcef`) sukses: smoke tests **47 lulus, 0 gagal**; Playwright Chromium **25 lulus, 0 gagal**. E2E mencakup eksplorasi, collision, dialog/quest, audio dispatch, mobile viewport/touch, battle movement/attack/guard/dodge/lane, party HUD/AI/commands, dan reset command. Chromium/touch emulation bukan pengujian Android fisik atau verifikasi output speaker.

## Belum dibuat
- [x] Verifikasi workflow Playwright run #79: smoke tests, instalasi Chromium, dan browser E2E berhasil.
- [x] Verifikasi workflow run #91: smoke tests, instalasi Chromium, dan browser E2E berhasil; cakupan collision, batas arena, dialog, dan viewport mobile lulus.
- [ ] Audit visual runtime pada browser Android/PC; viewport mobile di Chromium bukan validasi perangkat Android fisik.
- [x] Memindahkan quest tracker, prompt interaksi, dan dialog dari teks Phaser yang ikut mengecil ke DOM overlay responsif; run #130 lulus smoke dan Chromium E2E untuk viewport 390px.
- [x] Memoles skin UI prototype dengan palet teal/metal/gold, panel audio, tombol berlapis, dan fokus reduced-motion; tetap non-canon.
- [x] Menambah keterbacaan material props reruntuhan melalui layer bayangan, bevel, seam/plate, dan rivet dekoratif; ukuran collision tidak berubah.
- [x] Memoles layout DOM untuk kontrol sentuh pada layar sempit, safe-area inset, dan indikator fokus keyboard.
- [x] Menambahkan skin UI prototype non-canon dengan palet teal/metal/gold, panel audio, tombol berlapis, dan reduced-motion.
- [x] Memusatkan empat variasi material rubble placeholder ke material registry immutable dan pemilihan deterministik; geometri collision tetap tidak berubah.
- [x] Menambahkan E2E untuk memeriksa overflow horizontal dan ukuran target sentuh pada viewport 390px dan 320px (runs #101–#102 telah berhasil penuh).
- [x] Fondasi Battle Prototype side-view non-canon: arena uji, dummy pemain/lawan, gerak horizontal dan lane/depth, serangan berbasis arah/jarak/lane, cooldown, guard, AI mendekat dan menyelaraskan lane, HP HUD, dan keluar kembali ke eksplorasi.
- [x] Battle lane/depth movement dengan batas Y, depth sorting dummy, validasi serangan berdasarkan toleransi lane, dan AI penyelarasan lane; smoke tests ditambahkan.
- [x] Fondasi logika party: roster maksimal 15 (Kaelen + 14 slot ally), maksimal 3 anggota aktif, dan perintah AUTO/ATTACK/DEFEND/FOCUS dengan validasi target.
- [x] Mengintegrasikan party ke battle runtime: dua companion uji non-canon memiliki visual, HP, AI, dan perintah AUTO/ATTACK/DEFEND/FOCUS.
- [x] AUTO mengikuti lalu engage saat lawan dekat; ATTACK mengejar; DEFEND mengawal dan menyerap sebagian damage; FOCUS menyerang target valid.
- [x] Menambahkan HUD tiga slot, HP companion, reset command saat battle baru, dan pemilih perintah dengan target sentuh mobile.
- [x] Memperketat normalisasi ID anggota dan validasi target FOCUS agar input kosong/spasi tidak masuk ke state party; menambah tes immutability dan validasi input.
- [x] Memisahkan state input battle dari eksplorasi, menambahkan keyboard global untuk gerak battle dan mereset input saat window kehilangan fokus; kontrol sentuh juga memperbarui state khusus battle.
- [x] Menambahkan jalur keyboard capture dan event Phaser sebagai fallback input battle, serta Touch Events sebagai fallback untuk kontrol sentuh.
- [x] Menambahkan sinkronisasi E2E agar skenario battle menunggu visual dan state scene siap sebelum simulasi input.
- [x] Geometri hitbox/hurtbox terpisah, dodge, dan telegraph tersedia pada battle logic; validasi browser terbaru masih menunggu hasil workflow.
- [x] Integrasi party runtime non-canon ke battle prototype, termasuk AI AUTO/ATTACK/DEFEND/FOCUS dan HUD mobile.
- [x] Skill/resource runtime uji dan registry kemampuan data-driven; Arc Pulse tetap fixture non-canon.
- [x] Multi-enemy AI independen dan dynamic aggro: musuh dapat memilih Kaelen atau companion hidup, DEFEND memberi prioritas aggro dalam jarak, dan target marker divisualisasikan.
- [ ] Animasi tempur produksi, save/load, backend, serta aset visual/audio produksi.

## Deployment
Worker: aetherbound — https://aetherbound.danprap1991.workers.dev
Wrangler menerbitkan hanya folder `public/`. Jangan mengubah proyek undangan pernikahan lama.

## Catatan prototype
Objek, dialog, tugas, arena, dummy karakter, dua companion uji, dan angka tempur versi 0.2–0.6 adalah placeholder teknis non-canon. Companion uji bukan rekrutan cerita. Progres tugas uji hanya tersimpan selama sesi browser. Audio berupa nada/ambience sintetis prototipe, bukan aset produksi. Phaser dimuat melalui CDN. CI tidak membuktikan speaker Android atau deployment Worker terbaru.

## Lore
LORE_DATABASE.md adalah ringkasan sumber dan konflik yang belum diputuskan. Jangan mengubah canon tanpa persetujuan.


## Update milestone 0.9–1.0 — 2026-12-21
- [x] Registry kemampuan data-driven `public/src/ability-config.js`; definisi Arc Pulse terpusat dan divalidasi (target hidup, energi, cooldown, jangkauan).
- [x] Dynamic enemy target acquisition terhadap Kaelen/companion, termasuk DEFEND aggro bonus, target-switch hysteresis, dan damage menuju target yang benar.
- [x] Visual `TARGET` marker pada anggota party yang sedang diincar musuh.
- [x] Regression smoke tests untuk registry ability, target acquisition, prioritas DEFEND, dan marker.
- [x] Browser E2E membuktikan companion yang diincar kehilangan HP, HP Kaelen tidak berubah, targetId benar, dan marker terlihat.
- [x] GitHub Actions run `50731268192` pada commit `68bdcef11bc246e1e4322b638830e09b9db14970`: smoke **47/47**, Chromium E2E **25/25**.
- Batas validasi: Chromium CI bukan perangkat Android fisik; output speaker dan deployment Cloudflare tidak diverifikasi oleh run ini.


## Regression coverage tambahan — 2026-12-21 (menunggu CI)
- [x] Smoke test: dua musuh mengakuisisi target party berbeda dan memberikan damage pada Kaelen/companion yang benar dalam satu combat step.
- [x] Smoke test: musuh mengakuisisi ulang target hidup ketika target sebelumnya mati.
- [x] Browser E2E: skenario multi-musuh menyerang dua anggota party berbeda pada satu combat step.
- Commit test terbaru: `4fb8725ee4e756ffa2312c1d1020c991772760da`.
- Status verifikasi: perubahan test sudah tersimpan di `main`; pemeriksaan Actions untuk commit ini belum mengembalikan workflow run/status. Jangan menghitung tambahan test ini sebagai lulus sampai ada hasil CI.


## Status otoritatif — 2026-12-22, setelah PR #2 dan #3

- PR #4 (modular asset packages) telah di-merge ke main pada commit 8176db7388b8c4c42f4798fce69d4fb48676a6c1.
- PR #2 (visual production pipeline) telah di-merge melalui squash pada commit c1e2ec9872146093d8079f964319e2da56dd6104. Brief produksi visual dan template manifest tersedia; belum ada aset visual produksi yang diimpor.
- PR #3 (audio production pipeline) telah di-merge melalui squash pada commit b3b9b855237503928c6364742499c0381e437046. Brief audio dan template manifest tersedia; belum ada aset audio produksi yang diimpor.
- PR #5 (asset runtime adapters) masih Draft/open dan belum merge. Head 5a4c6fa tertinggal 16 commit dari main; Cloudflare Workers Builds melaporkan Failed / Not deployed. GitHub Actions untuk head tersebut belum mengembalikan run. Jangan klaim runtime adapter teruji pada head terbaru atau deployment berhasil.
- PR #1 (combat effects + Phase 4 audit) masih Draft/open dan belum merge; branch belum sinkron dengan main setelah PR #4 dan PR #2/#3. Rebase/merge conflict resolution dan pemeriksaan ulang diperlukan sebelum merge.
- Repository tetap Public sesuai keputusan pemilik. Tidak ada perubahan visibilitas.
- Fase 4 masih terbuka. Estimasi terakhir yang didokumentasikan adalah 58%; keputusan pemilik D-01–D-16, semantic PII/publication review, dan verifikasi deployment tetap menjadi gate. D-17 mengonfirmasi keputusan Public.
- Fase 5 belum dimulai. Brief pipeline sudah ada, tetapi produksi visual/audio baru dimulai setelah Phase 4 ditutup dan keputusan canon/visual yang diperlukan tersedia.
- Batas validasi: CI GitHub Actions tidak sama dengan Cloudflare deployment, dan Chromium bukan uji Android fisik atau bukti output speaker.


## Rekonsiliasi CI dan integrasi — 2026-12-22

- PR #6 (status sync) telah di-merge ke main melalui squash pada commit `93e3a24ecc9ea6293afcbce778cbf394eefc3023`.
- GitHub Actions push run `51013351796` pada commit merge tersebut selesai dengan **success**. Job `smoke-tests` menyelesaikan validasi modular asset packages, Node smoke tests, instalasi Chromium, dan browser E2E; seluruh langkah sukses.
- Hasil ini memvalidasi snapshot main setelah PR #6, termasuk regression coverage yang sudah ada pada commit tersebut. Ini bukan pengujian perangkat Android fisik, output speaker, atau deployment Cloudflare.
- PR #5 head `5a4c6fa21314d629e5eff3183c0705accffe2a26` memiliki GitHub Actions run #461 sukses, tetapi branch tetap divergen terhadap main dan Cloudflare build untuk head itu berstatus Failed / Not deployed. Kedua masalah tersebut belum terselesaikan.
- PR #1 tetap Draft/open dan divergen terhadap main. Tidak ada merge atau force-push dilakukan; sinkronisasi membutuhkan integrasi tiga-arah dan validasi ulang karena beberapa file runtime, workflow, test, dan status docs berubah pada kedua sisi.
- Progress Fase 4 diperbarui menjadi 59% setelah rekonsiliasi CI current-main dan inventaris tujuh manifest runtime ditutup; keputusan canon/publikasi pemilik, semantic review, dependency integrity, dan deployment verification tetap terbuka.


## Audit checkpoint Fase 4 — 2026-12-22

- Bukti dan gate rinci dicatat di [PHASE4_AUDIT_CHECKPOINT.md](PHASE4_AUDIT_CHECKPOINT.md).
- PR #7 telah merge pada `63d1c52ef5f273b6e652ad40409b9a885736acd1`; PR-head run #468 / ID `51015139389` sukses. Post-merge push run #469 / ID `51018095490` masih berjalan saat catatan dibuat.
- Inventaris langsung memeriksa tujuh manifest aset; semuanya scaffold dengan daftar aset kosong. Tidak ada aset produksi yang dapat dinyatakan memiliki provenance final.
- Phaser 3.80.1 MIT license dan sumber rilis resmi telah diidentifikasi, tetapi runtime CDN belum memiliki SRI/crossorigin; package lockfile juga belum ada. Dependency integrity belum ditutup.
- Fase 4 naik dari 58% menjadi **59%** hanya untuk sub-gate rekonsiliasi CI dan inventaris aset. Owner decisions, semantic publication review, deployment, serta dependency hardening tetap menjadi blocker.


## Addendum status — 2026-12-22, setelah PR #9

- PR #9 merged ke main pada `920a4518a294dc03221f82a8e38caa623cd8f70c`; branch dependency integrity sudah selesai.
- Main kini memiliki `package-lock.json` (lockfileVersion 3), CI `npm ci`, GitHub Actions pinned full SHA, workflow permission minimum `contents: read`, job timeout/concurrency, serta Phaser 3.80.1 SHA-384 SRI dan CORS.
- PR-head run #474 / ID `51026454712` sukses penuh, termasuk Chromium browser E2E. Push run main #475 / ID `51027307743` masih berjalan pada saat pembaruan ini; E2E masih berlangsung setelah smoke dan asset validation sukses.
- Cloudflare Workers Builds untuk merge commit sedang berjalan (build ID `5174028a-c717-4b03-b203-c00de7b06de3`). Status deployment belum dapat dinyatakan sukses.
- Fase 4 tetap 59% sementara menunggu hasil CI pasca-merge. PR #1/#5, owner decisions D-01–D-16, semantic publication review, dan verifikasi deployment masih terbuka.



## Koreksi status otoritatif — 2026-12-22

- PR #9 dependency integrity merged pada `920a4518a294dc03221f82a8e38caa623cd8f70c`.
- PR-head run #474 / ID `51026454712` dan main push run #475 / ID `51027307743` keduanya **success**; run #475 menyelesaikan npm ci, asset validation, smoke tests, Chromium, browser E2E, dan diagnostics upload.
- Cloudflare Workers Builds check run `157542352096` / build `5174028a-c717-4b03-b203-c00de7b06de3` juga **success** untuk merge commit. Endpoint/runtime production belum diverifikasi independen.
- Sub-gate dependency integrity ditutup dan Fase 4 diperbarui menjadi **60%** (dari 59%). Tidak ada kenaikan untuk owner-dependent review, semantic publication review, integrasi PR #1/#5, atau aset produksi.


## Latest verified development — 2026-12-22

- PR #13 combat feedback modularization merged to main at `78069dd`; run #490 passed smoke + Chromium E2E and its Cloudflare Preview deployed.
- PR #14 nested world immutability/mobile battle QA merged to main at `3bec9e4`; run #492 passed smoke + Chromium E2E and its Cloudflare Preview deployed. Main push validation and Cloudflare build for this merge commit were still in progress at the time of this note.
- PR #5 is closed as superseded by PR #12. No old branch history was merged.
- PR #15 restores the reachable Git-history scanner in CI. Initial scanner artifact reports 729 text blobs scanned, 0 binary/oversized skipped, and 0 heuristic findings; smoke tests passed, while Chromium E2E and Cloudflare build were still running.
- Phase 4 remains **60%** until the security scanner is merged and the next independent audit gates are closed. See `PHASE4_AUDIT_CHECKPOINT.md`, `PHASE4_OWNER_DECISION_DOCKET.md`, `LORE_SOURCE_MATRIX.md`, and the continuity/episode traceability maps.
- Owner decisions D-01–D-16, semantic PII/publication review, production runtime verification, and production asset provenance remain open. D-17 Public remains resolved. Phase 5 remains blocked.



## Correction — latest integration and branch status, 2026-12-22

- PR #14 merge commit `3bec9e4bad578fbed7dc3ca6651f5de7defb1fc3` post-merge GitHub Actions run #494 / ID `51036094010` completed **success**, including smoke tests and Chromium E2E.
- Cloudflare Workers Builds check for the same main merge commit (build ID `347e0a03-d86a-4ea8-a2fc-aa572b05bf0c`) completed **success**. This confirms the build pipeline for that commit, not independent production endpoint/runtime behavior.
- PR #15 was closed as stale after main advanced; its run #493 passed, including the first live history scan: **729 text blobs**, 0 binary/oversized skipped, 0 heuristic findings, smoke tests and Chromium E2E success, plus a deployed Preview. Its scanner changes were cleanly ported to current main in PR #17.
- PR #17 (`security/phase4-history-audit-mainline`) is the current security integration PR; current-head CI and Cloudflare checks are pending.
- PR #16 is the source traceability/owner docket and public handover cleanup PR. Its latest run #499 has smoke tests passed; Chromium install/E2E are still pending.
- Phase 4 remains **60%** until PR #17 and PR #16 are merged and the remaining owner-dependent, semantic publication, production runtime, and asset provenance gates are separately assessed. Phase 5 remains blocked.


## Latest integration correction — 2026-12-22

- PR #17 merged at `f75dbdb`; reachable-history heuristic scanning is now active in main CI. PR-head run #500 passed 94 smoke + 28 Chromium E2E, and the 744-blob audit artifact recorded 0 heuristic findings. Main post-merge run #503 and Cloudflare build were still pending.
- PR #15 is closed as superseded by PR #17. Its prior run #493 also passed.
- PR #16 source traceability, owner docket, third-party notices, README/lore links, and public handover cleanup: run #502 passed; Cloudflare Preview deployed. Awaiting merge.
- PR #18 keeps Arc Pulse tuning solely in the ability registry; current-head CI is in progress.
- Phase 4 remains **60%** until PR #16/#18 and post-merge validation close their gates. Owner decisions, semantic publication review, production runtime verification, and production asset provenance remain open.


## Correction — PR #18 and documentation validation, 2026-12-22

- PR #18 merged at `30acff3`; Arc Pulse values now have one source of truth in the ability registry. Run #504 passed **95 smoke + 28 Chromium E2E**, and its Cloudflare Preview deployed.
- Main post-merge run #503 for the security scanner merge passed **94 smoke + 28 Chromium E2E** and scanned 750 text blobs with 0 heuristic findings.
- PR #16 documentation/traceability/handover branch run #507 passed **94 smoke + 28 Chromium E2E**; Cloudflare Preview deployed. It is awaiting merge.
- PR #1 remains a divergent legacy branch. Its meaningful code/security/source-map deltas have been selectively ported; after PR #16 merges, close PR #1 as superseded rather than merging its history.
- Phase 4 remains **60%** pending the documentation integration and legacy branch closeout. Owner decisions, semantic historical review, production runtime verification, and asset provenance remain open.
