# NEXT TASK — AETHERBOUND

## Prioritas otoritatif — 2026-12-27

Status ini menggantikan prioritas dan estimasi lama yang tercatat di bagian riwayat bawah.

1. Selesaikan PR #45: validasi ulang head terbaru setelah perbaikan ekspektasi E2E untuk finisher. Pastikan smoke tests, Chromium E2E, audit riwayat, validasi aset, dan Cloudflare Workers build semuanya lulus sebelum merge.
2. Setelah PR #45, lakukan penyegaran dokumentasi teknis yang tersisa. README dan NEXT_TASK diperbarui pada checkpoint ini; lakukan inventaris tautan dan referensi sebelum memindahkan puluhan dokumen root ke `docs/`.
3. Lakukan audit referensi silang sebelum migrasi dokumen root. Pertahankan dokumen sumber lore/traceability pada lokasi yang jelas dan jangan mengubah isi canon saat relokasi.
4. Lanjutkan semantic publication review secara bertahap untuk current HEAD dan reachable history; heuristic scan bukan semantic clearance.
5. Siapkan ringkasan keputusan D-13 berdasarkan proposal registri S2–S3 yang sudah merged; klasifikasi tetap menunggu persetujuan pemilik.
6. Audit provenance/lisensi untuk 10 kandidat visual yang tercatat sebagai `proposed`. Saat ini 0 approved dan 0 integrated; jangan memasukkan binary atau menandai kandidat runtime-loadable sebelum hak redistribusi dan approval jelas.
7. Verifikasi endpoint/runtime produksi melalui bukti Cloudflare yang otoritatif dan pemeriksaan endpoint independen bila tersedia.
8. Minta keputusan pemilik hanya untuk konflik canon/produk D-01–D-14 yang sudah disajikan dalam paket, serta D-15/D-16 secara terpisah.

Phase 4 tetap **60%**; Phase 5 belum dimulai. Repository tetap Public. Tidak ada perubahan canon, rewrite Git history, atau penghapusan file legacy. File root `index.html`, `src/main.js`, dan `style.css` tetap di bawah keputusan pemilik D-16.

## Checkpoint main terakhir
- Main commit: `5982cbf95eb7115846c41baa1443c0467a2dd257` (PR #44 merged).
- GitHub Actions run #628: **122/122 smoke tests** dan **38/38 Chromium E2E** lulus; audit riwayat dan validasi aset lulus.
- Cloudflare Workers build untuk commit main tersebut: **success**. Ini bukti build, bukan verifikasi independen endpoint produksi.
- Aset: 10 visual records berstatus `proposed`; 0 approved, 0 integrated. Tiga manifest audio masih kosong.
- PR #45 (auto-advance target setelah musuh tumbang) belum merged. Head terbaru harus lulus seluruh pemeriksaan current-head, termasuk Chromium E2E.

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


## Status fase kerja — diperbarui 2026-12-22

Dokumen fase dan review gate: [DEVELOPMENT_PHASES.md](DEVELOPMENT_PHASES.md).

- Fase 0 (fondasi proyek): selesai.
- Fase 1 (eksplorasi): fondasi prototype selesai; uji Android awal pernah dikonfirmasi pengguna.
- Fase 2 (combat & party): fondasi battle, party, ability framework, multi-enemy AI, dan dynamic aggro tersedia; angka/unit uji tetap non-canon.
- Fase 3 (stabilitas arsitektur): fondasi inti telah diimplementasikan dan diuji. PR #1 masih perlu sinkronisasi aman terhadap main sebelum integrasi final.
- Fase 4 (review data menyeluruh): sedang berlangsung, estimasi terakhir 59%. Gate yang tersisa mencakup keputusan pemilik D-01–D-16, semantic PII/publication review, serta verifikasi deployment independen.
- Fase 5 (produksi visual/audio): pipeline brief dan manifest sudah tersedia melalui PR #2/#3 yang telah merge; produksi/impor aset final belum dimulai.
- Fase 6 (konten & persistensi) dan Fase 7 (release readiness): belum dimulai.

## Validasi dan status publikasi

- Repository GitHub berstatus **Public** sesuai keputusan pemilik (D-17). Jangan mengubah visibilitas.
- GitHub Actions untuk PR #5 pada head saat ini lulus melalui run #461; Cloudflare build untuk head tersebut tetap berstatus Failed / Not deployed. CI bukan bukti deployment.
- CI Chromium tidak menggantikan uji perangkat Android fisik; audio dispatch tidak membuktikan keluaran speaker.
- Aset produksi belum tersedia; procedural visuals dan Web Audio synthesis masih fallback/prototype.

## Prioritas berikutnya

1. Selesaikan validasi PR #6 dan sinkronkan dokumentasi status yang masih relevan.
2. Tangani divergence PR #5 dan PR #1 secara aman; jangan force-push atau menimpa riwayat.
3. Telusuri penyebab Cloudflare build failure dari log yang dapat diakses; jangan menyatakan deployment berhasil tanpa bukti.
4. Lanjutkan audit Phase 4 yang tidak membutuhkan keputusan pemilik, dan pertahankan gate D-01–D-16 sampai keputusan diberikan.
5. Setelah Phase 4 ditutup, lanjutkan produksi visual/audio berdasarkan brief yang sudah disetujui.

## Checkpoint kerja — 2026-12-22

- PR #4 modular asset packages telah merge ke main.
- PR #2 visual production pipeline dan PR #3 audio production pipeline telah merge ke main. Keduanya hanya menambahkan brief/template dan belum menyediakan aset produksi.
- PR #5 asset runtime adapters masih tertahan: branch tertinggal 16 commit dari main, Cloudflare build terakhir Failed / Not deployed, dan tidak ada GitHub Actions run yang terkonfirmasi pada head terakhir. Sinkronisasi dan diagnosis build diperlukan.
- PR #1 combat effects masih Draft/open dan perlu disinkronkan terhadap main setelah merge PR lain sebelum dapat dievaluasi untuk merge.
- Fase 4 tetap terbuka pada estimasi terakhir 58%. D-01–D-16 dan audit semantic PII/publication masih membutuhkan tindak lanjut; D-17 (repository Public) telah diputuskan pemilik.
- Jangan memulai impor aset produksi besar sebelum gate Phase 4 ditutup. Gunakan brief visual/audio yang sudah tersedia sebagai pedoman, bukan klaim bahwa aset final telah dibuat.


## Rekonsiliasi terbaru — 2026-12-22

- PR #6 telah merge ke main pada `93e3a24ecc9ea6293afcbce778cbf394eefc3023`.
- Post-merge GitHub Actions push run `51013351796` selesai **success**; asset package validation, Node smoke tests, Chromium setup, dan browser E2E semuanya berhasil.
- PR #5 run #461 pada head PR tetap **success**, tetapi PR masih divergen dari main; Cloudflare build pada head itu tetap Failed / Not deployed. Jangan menyamakan CI dengan deployment.
- PR #1 dan #5 belum aman untuk merge karena divergence. Jangan force-push, menimpa main, atau membuat klaim sinkronisasi sebelum pemeriksaan konflik dan tes current-head selesai.
- Prioritas teknis: cari jalur integrasi aman untuk adapter dan combat branches, periksa status review threads/CI terkini, serta audit Phase 4 non-owner-dependent. Owner-dependent D-01–D-16, semantic publication review, dan deployment verification tetap menjadi gate. Progress diperbarui menjadi 59% setelah sub-gate CI reconciliation dan inventory manifest selesai; dependency integrity, semantic review, owner decisions, dan deployment tetap terbuka.


## Audit checkpoint terbaru — 2026-12-22

- Lihat [PHASE4_AUDIT_CHECKPOINT.md](PHASE4_AUDIT_CHECKPOINT.md) untuk bukti dan gate rinci.
- PR #7 merged; head run #468 / ID `51015139389` sukses. Push run pasca-merge #469 / ID `51018095490` masih berjalan pada saat checkpoint.
- Tujuh manifest aset diperiksa langsung; seluruhnya scaffold dan kosong. Aset produksi belum ada.
- Phaser 3.80.1 berlisensi MIT menurut sumber resmi, tetapi tag CDN di `public/index.html` belum memakai SRI/crossorigin dan repo belum memiliki lockfile. Jangan klaim supply-chain gate selesai.
- Fase 4: **59%**. Kenaikan satu poin berasal dari rekonsiliasi CI current-main dan inventaris manifest, bukan penutupan gate owner-dependent atau publication review.


## Checkpoint terbaru — PR #9 dependency integrity (2026-12-22)

- PR #9 telah merge ke main pada `920a4518a294dc03221f82a8e38caa623cd8f70c`.
- Lockfile npm dan `npm ci` sekarang aktif; workflow memakai least-privilege permission, pinned action SHAs, timeout, serta concurrency; Phaser CDN sudah memakai SRI SHA-384 dan CORS.
- PR-head run #474 sukses penuh, termasuk Chromium E2E. Main push run #475 masih menjalankan browser E2E setelah smoke dan asset validation sukses.
- Cloudflare build merge commit masih berjalan; jangan klaim deployment berhasil sampai check Cloudflare menyatakan success.
- Prioritas teknis berikutnya: (1) selesaikan verifikasi main run #475 dan Cloudflare build; (2) buat rekonsiliasi dokumentasi/hasil audit; (3) integrasikan PR #5 adapter dan PR #1 combat secara tiga-arah dari main terbaru, tanpa force-push; (4) lanjutkan audit non-owner-dependent sambil menahan gate D-01–D-16 dan semantic publication review.
- Persentase Fase 4 belum dinaikkan dari 59% sampai CI pasca-merge terkonfirmasi.



## Hasil verifikasi PR #9 — 2026-12-22

- PR #9 merged ke main pada `920a4518a294dc03221f82a8e38caa623cd8f70c`.
- Main push CI run #475 / ID `51027307743` **success** penuh, termasuk npm ci, asset validation, smoke tests, Chromium, browser E2E, dan diagnostics upload. PR-head run #474 juga success.
- Cloudflare Workers Builds check `157542352096` / build `5174028a-c717-4b03-b203-c00de7b06de3` **success**. Tetap lakukan verifikasi endpoint/runtime terpisah sebelum mengklaim seluruh production release gate selesai.
- Dependency integrity sub-gate ditutup; Fase 4 kini **60%**. Prioritas berikutnya adalah port aman adapter PR #5 ke branch baru (PR #11), lalu rekonsiliasi PR #1; lanjutkan audit semantic/publication dan owner-dependent tanpa mengubah canon/sejarah.


## Latest execution priorities — 2026-12-22

1. Finish PR #15 current-head Chromium E2E and Cloudflare build; merge only after both succeed and review is clean. This restores ongoing reachable-history heuristic scanning to main.
2. Merge the Phase 4 source traceability/documentation PR after checking its source references and CI.
3. Selectively complete the remaining useful deltas from legacy PR #1, then close it as superseded; do not merge its 131-commit divergent history or rewrite refs.
4. Verify the main Worker runtime independently; a successful Preview/build is not production endpoint verification.
5. Continue semantic review of public documents/history and request owner decisions only for D-01–D-16, D-15 history rewrite, and D-16 root legacy-file disposition. Do not alter canon or delete legacy files without approval.
6. Keep Phase 5 blocked until Phase 4 exit criteria are actually satisfied. Current Phase 4 estimate remains **60%**; do not increase it based only on open PRs or documentation additions.



## Correction — latest integration and branch status, 2026-12-22

- PR #14 merge commit `3bec9e4bad578fbed7dc3ca6651f5de7defb1fc3` post-merge GitHub Actions run #494 / ID `51036094010` completed **success**, including smoke tests and Chromium E2E.
- Cloudflare Workers Builds check for the same main merge commit (build ID `347e0a03-d86a-4ea8-a2fc-aa572b05bf0c`) completed **success**. This confirms the build pipeline for that commit, not independent production endpoint/runtime behavior.
- PR #15 was closed as stale after main advanced; its run #493 passed, including the first live history scan: **729 text blobs**, 0 binary/oversized skipped, 0 heuristic findings, smoke tests and Chromium E2E success, plus a deployed Preview. Its scanner changes were cleanly ported to current main in PR #17.
- PR #17 (`security/phase4-history-audit-mainline`) is the current security integration PR; current-head CI and Cloudflare checks are pending.
- PR #16 is the source traceability/owner docket and public handover cleanup PR. Its latest run #499 has smoke tests passed; Chromium install/E2E are still pending.
- Phase 4 remains **60%** until PR #17 and PR #16 are merged and the remaining owner-dependent, semantic publication, production runtime, and asset provenance gates are separately assessed. Phase 5 remains blocked.


## Latest priorities — after PR #17 — 2026-12-22

1. Verify main post-merge run #503 and Cloudflare build for commit `f75dbdb`; only then close the reachable-history CI integration sub-gate.
2. Merge PR #16 after current-head CI and Preview are confirmed; it restores source traceability, owner decision docket, dependency notices, and sanitized public handover docs.
3. Finish PR #18's current-head smoke/Chromium E2E and Preview; merge only if all checks pass.
4. Close legacy PR #1 as superseded after the remaining selective deltas are merged; do not merge its divergent history or rewrite refs.
5. Continue owner-dependent D-01–D-16 review, semantic PII/publication review, independent production runtime verification, and asset provenance. Keep Phase 5 blocked.


## Latest priorities — after PR #18 — 2026-12-22

1. Finish PR #16's final documentation status refresh and merge after its latest current-head CI/Preview checks pass.
2. Close legacy PR #1 as superseded once PR #16 is integrated. Do not merge its divergent history; its meaningful code/security/source-map changes have been selectively ported.
3. Verify the current main post-merge CI after PR #18 commit `30acff3`; do not infer production runtime from a Preview/check-run dashboard path.
4. Continue owner-dependent D-01–D-16 review, semantic PII review of historical public content, independent production endpoint verification, and production asset provenance.
5. Keep Phase 5 blocked until Phase 4 exit criteria are met. Current Phase 4 estimate remains **60%**.
