# AETHERBOUND — DEVELOPMENT PHASES & REVIEW GATES

## Koreksi status otoritatif — 2026-12-23

Status di bagian ini menggantikan status fase/PR bertanggal sebelumnya di dokumen ini.

- Fase 0–3: fondasi proyek, eksplorasi, combat/party, dan stabilitas arsitektur inti telah tersedia; detail milestone historis tetap tercatat di dokumen status.
- Main post-merge run #519 selesai success: 95 Node smoke tests dan 28 Chromium E2E; audit reachable history dan validasi modular asset sukses.
- **Fase 4: 60%, masih berlangsung.** PR #13/#14/#16/#17/#18/#20/#22/#23 sudah merged. Post-merge main run #519 sukses: 95 smoke tests, 28 Chromium E2E, history audit, dan modular asset validation.
- PR #20 Decision Consolidation telah merged melalui squash; current-head run #515 sukses dengan 95 Node smoke tests dan 28 Chromium E2E. PR #22 proposal editorial juga telah merged tanpa mengubah canon.
- PR #22 (proposal editorial The Weaver) dan PR #23 (proposal registri S2–S3) telah merged sebagai dokumen non-canon. Post-merge main run #522 sukses; run #532 setelah PR #23 sedang berjalan. PR #21 status refresh menunggu current-head revalidation setelah PR #23.
- D-01–D-14 memerlukan keputusan canon/produk; D-15 rewrite sejarah Git dan D-16 disposisi root legacy memerlukan persetujuan eksplisit; D-17 repository Public selesai.
- Semantic publication review seluruh sejarah publik, provenance tujuh manifest aset (saat ini kosong), dan verifikasi independen endpoint produksi tetap terbuka.
- Fase 5 tetap diblokir sampai seluruh exit criteria Fase 4 dipenuhi.

Repository tetap Public. Tidak ada rewrite sejarah Git, penghapusan legacy, atau perubahan canon tanpa persetujuan yang sesuai.


Dokumen ini menjadi sistem kerja utama agar implementasi, pengujian, audit data, dan publikasi tidak tercampur.

## Aturan kerja tetap
1. Kerjakan secara mandiri melalui GitHub bila akses memungkinkan; minimalkan permintaan manual.
2. Setiap milestone harus punya tujuan, hasil nyata, test otomatis, dan bukti CI.
3. Jangan menyebut pekerjaan selesai sebelum tes yang relevan selesai. Bedakan static/code checks, smoke tests, Chromium E2E, Android fisik, audio speaker, dan deployment.
4. Perubahan lore/canon hanya dengan persetujuan pemilik. Semua dummy, companion uji, arena, quest, dan angka battle prototipe tetap non-canon.
5. Laporan hanya pada perkembangan signifikan atau hambatan yang membutuhkan keputusan. Sertakan nomor GitHub Actions run dan persentase fase berdasarkan gerbang yang benar-benar selesai.
6. Setiap perubahan kode wajib menjaga dokumentasi status dan handover tetap sinkron.

## Peta fase proyek

| Fase | Fokus | Gerbang keluar |
|---|---|---|
| 0. Fondasi proyek | Repository, tooling, browser boot, workflow | Game dapat dibangun dan workflow berjalan |
| 1. Eksplorasi | Gerak, collision, interaksi, dialog, quest, environment | Smoke + Chromium E2E; uji Android awal |
| 2. Combat & party | Battle loop, target, party AI, skill, aggro | Combat regressions lulus dan perilaku dapat direproduksi |
| 3. Stabilitas arsitektur | Pisahkan pure logic, event, action resolution, efek/presentasi; regression coverage | Batas modul jelas, test deterministik, CI hijau |
| 4. REVIEW DATA MENYELURUH | Audit seluruh sumber lore, design, dokumen teknis, kode, data, aset, lisensi, dan keamanan repo | Review matrix lengkap, konflik dicatat, sumber canon ditetapkan, risiko publik ditutup |
| 5. Produksi visual & audio | Art direction final, aset karakter/lingkungan, animasi, musik/SFX | Aset disetujui, pipeline konsisten, uji browser dan perangkat |
| 6. Konten & persistensi | Save/load, progression, backend, quest/content production | Skema data tervalidasi, migrasi dan recovery diuji |
| 7. Release readiness | Optimasi, accessibility, QA perangkat, keamanan, deployment, backup | Release checklist lengkap dan deployment diverifikasi |

## Kapan review semua data dilakukan?
Review menyeluruh dilakukan **di akhir Fase 3 dan wajib lulus sebelum Fase 5 dimulai**. Fase 4 adalah checkpoint formal. Kita tidak perlu menunggu semua visual jadi; justru audit dilakukan sebelum produksi aset besar agar tidak membangun konten di atas lore, spesifikasi, atau data yang saling bertentangan.

Review Fase 4 meliputi:
- Lore: seluruh arsip sumber, urutan prioritas versi, konflik, istilah, karakter, timeline, dan keputusan canon.
- Game design: core loop, combat, party, progression, equipment, quest, economy, platform, dan UX.
- Engineering: arsitektur, modul, state, event/action, dependency, build, workflow, dan test coverage.
- Data & assets: schema, ID, placeholder vs canon, provenance, lisensi, format, ukuran, dan pipeline.
- Security/publication: riwayat Git, file sensitif, token/secret, konfigurasi, endpoint, data pribadi, dependency, serta lisensi pihak ketiga.
- Hasil audit: matriks sumber → keputusan → status → konflik → tindakan; tidak mengubah canon secara otomatis.

## Status saat ini — 2026-12-21
- Fase 0: selesai.
- Fase 1: fondasi prototype selesai; validasi awal Android pernah dikonfirmasi pengguna. Uji Android terbaru belum dilakukan ulang.
- Fase 2: fondasi battle/party/skill/multi-enemy/dynamic aggro tersedia; seluruh angka dan unit uji tetap non-canon.
- Fase 3: fondasi arsitektur inti telah diimplementasikan dan diuji pada feature branch; integrasi PR #1 masih memerlukan sinkronisasi aman.
- Fase 4: sedang berjalan, 59% per 2026-12-22. Lihat PHASE4_AUDIT_CHECKPOINT.md untuk bukti, scope, dan gate terbuka.
- Fase 5–7: belum dimulai; Fase 5 tetap ditahan sampai exit criteria Fase 4 terpenuhi.

## GitHub Actions baseline
- Workflow: .github/workflows/prototype-check.yml
- Runner: ubuntu-24.04 (standard GitHub-hosted runner).
- Run #296 / ID 50744874653 / commit 2d9156d6511db983e38cc5e4d14fba8dc4e431c5: **54 smoke tests lulus, 26 Chromium E2E lulus, 0 gagal**.
- Browser E2E bukan uji Android fisik; audio state bukan bukti output speaker; CI bukan bukti deployment Worker.
- Standard GitHub-hosted runners untuk repository publik gratis, tetapi publikasi membuka kode dan seluruh riwayat Git kepada publik. Jangan ubah visibility sebelum security/publication gate Fase 4 minimal selesai.

## Public repository checklist
- [ ] Audit seluruh riwayat commit, bukan hanya file pada HEAD.
- [ ] Secret scanning untuk token, credentials, private keys, .env, dump, backup, dan data pribadi.
- [ ] Pastikan tidak ada materi lore/dokumen yang memang harus tetap privat.
- [ ] Audit lisensi aset, font, audio, library, dan kontribusi.
- [ ] Periksa workflow permissions, third-party actions, dependency, dan artifact.
- [ ] Pastikan pemilik memahami bahwa public repo dapat di-clone/fork dan perubahan visibility tidak menarik kembali salinan yang sudah dibuat orang lain.
- [x] Repository Public sesuai keputusan pemilik D-17. Jangan meminta perubahan visibility; lanjutkan semantic review isi publik dan sejarah secara terpisah.

## Kebijakan laporan
Laporan signifikan mencantumkan: fase/milestone, perubahan konkret, test pass/fail, GitHub Actions run number, batas pengujian, dan progress meter fase. Jangan menampilkan persentase proyek keseluruhan tanpa denominator deliverable yang disepakati.


## Status otoritatif terbaru — 2026-12-22

- Repository Public sesuai keputusan pemilik; D-17 selesai. Visibility tidak perlu diubah.
- Fase 3 fondasi arsitektur telah tersedia; PR #1 masih perlu integrasi aman terhadap main.
- Fase 4 **59%**. Sub-gate rekonsiliasi CI current-main dan inventaris tujuh manifest runtime ditutup. Lihat PHASE4_AUDIT_CHECKPOINT.md.
- Phaser 3.80.1 MIT license teridentifikasi dari sumber resmi, tetapi CDN SRI/crossorigin dan dependency lockfile belum ada; jangan menyatakan supply-chain gate lulus.
- D-01–D-16, semantic PII/publication review, deployment verification, dan integrasi PR #1/#5 tetap terbuka. Fase 5 tidak dimulai sebelum Fase 4 ditutup.


## Addendum status — 2026-12-22, PR #9

- PR #9 dependency integrity telah merge ke main pada `920a4518a294dc03221f82a8e38caa623cd8f70c`.
- Main kini menggunakan npm lockfile + `npm ci`, GitHub Actions pinned full SHA dan permission minimum, serta Phaser CDN dengan SRI/CORS.
- PR-head CI run #474 sukses penuh. Push validation main run #475 masih berjalan (browser E2E belum selesai pada saat catatan ini dibuat); Cloudflare Workers Build untuk merge commit juga masih berjalan.
- Fase 4 tetap **59%** sampai verifikasi post-merge selesai. Owner decisions D-01–D-16, semantic publication review, deployment verification, serta integrasi aman PR #1/#5 tetap menjadi gate terpisah.



## Koreksi status fase — 2026-12-22

- PR #9 dependency integrity merged ke main pada `920a4518a294dc03221f82a8e38caa623cd8f70c`.
- PR-head CI #474 dan main push CI #475 / ID `51027307743` selesai **success**, termasuk browser E2E. Cloudflare Workers Builds check `157542352096` juga **success** untuk merge commit.
- Sub-gate dependency integrity ditutup. Fase 4 kini **60%**.
- Verifikasi endpoint/runtime independen, owner decisions D-01–D-16, semantic PII/publication review, integrasi PR #1/#5, dan provenance aset produksi tetap terbuka. Fase 5 tetap tertahan sampai seluruh exit criteria Fase 4 terpenuhi.


## Status refresh — 2026-12-22, after PR #13 and PR #14

- PR #13 combat feedback modularization is merged to main; run #490 passed smoke and Chromium E2E, and its Cloudflare Preview deployed.
- PR #14 nested world configuration immutability and mobile touchscreen battle regression coverage is merged to main; run #492 passed smoke and Chromium E2E, and its Cloudflare Preview deployed. Post-merge main validation and Cloudflare build were pending at checkpoint time.
- PR #5 is closed as superseded by PR #12. PR #1 remains a legacy divergent branch and is being selectively superseded rather than merged wholesale.
- PR #15 is restoring reachable Git-history heuristic scanning in CI. Its initial PR scan covered 729 text blobs with zero findings; full workflow and Cloudflare checks were pending.
- Phase 4 remains **60%** pending PR #15 merge/post-merge verification, source traceability documentation integration, semantic publication review, owner decisions D-01–D-16, independent production runtime verification, and production asset provenance. Phase 5 remains held.



## Correction — latest integration and branch status, 2026-12-22

- PR #14 merge commit `3bec9e4bad578fbed7dc3ca6651f5de7defb1fc3` post-merge GitHub Actions run #494 / ID `51036094010` completed **success**, including smoke tests and Chromium E2E.
- Cloudflare Workers Builds check for the same main merge commit (build ID `347e0a03-d86a-4ea8-a2fc-aa572b05bf0c`) completed **success**. This confirms the build pipeline for that commit, not independent production endpoint/runtime behavior.
- PR #15 was closed as stale after main advanced; its run #493 passed, including the first live history scan: **729 text blobs**, 0 binary/oversized skipped, 0 heuristic findings, smoke tests and Chromium E2E success, plus a deployed Preview. Its scanner changes were cleanly ported to current main in PR #17.
- PR #17 (`security/phase4-history-audit-mainline`) is the current security integration PR; current-head CI and Cloudflare checks are pending.
- PR #16 is the source traceability/owner docket and public handover cleanup PR. Its latest run #499 has smoke tests passed; Chromium install/E2E are still pending.
- Phase 4 remains **60%** until PR #17 and PR #16 are merged and the remaining owner-dependent, semantic publication, production runtime, and asset provenance gates are separately assessed. Phase 5 remains blocked.


## Status correction — PR #17 security scanner integrated, 2026-12-22

- PR #17 merged at `f75dbdb`; main CI now fetches full available Git history and runs the credential-pattern scanner on each workflow run.
- PR-head run #500: **94/94 smoke**, **28/28 Chromium E2E**, 744 text blobs scanned, 0 binary/oversized skipped, 0 heuristic findings. Cloudflare Preview deployed.
- Post-merge main run #503 and Cloudflare build were still running at this checkpoint; keep that verification gate open until both complete.
- PR #16 docs/traceability/handover cleanup run #502 passed and its Preview deployed; PR #18 ability tuning source-of-truth cleanup is validating.
- Phase 4 remains **60%**; Phase 5 remains gated.


## Status correction — PR #18 and PR #16 validation, 2026-12-22

- PR #18 merged: Arc Pulse tuning now has a single source of truth in the ability registry; run #504 passed **95/95 smoke** and **28/28 Chromium E2E**.
- PR #17 security scanner merge post-validation run #503 passed **94/94 smoke**, **28/28 Chromium E2E**, and scanned 750 text blobs with 0 heuristic findings.
- PR #16 source traceability/owner docket/handover docs run #507 passed **94/94 smoke** and **28/28 Chromium E2E**; its Cloudflare Preview deployed. Merge is pending.
- PR #1 is now ready to be closed as superseded after PR #16 merges; no legacy branch history should be merged.
- Phase 4 remains **60%** pending documentation merge/legacy closeout and the remaining owner, semantic publication, production runtime, and asset provenance gates.
