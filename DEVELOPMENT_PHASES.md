# AETHERBOUND — DEVELOPMENT PHASES & REVIEW GATES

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
- Fase 3: **selesai pada branch `feature/combat-effects`**. Pure combat action resolution, event derivation, dan feedback presentation telah dipisah; regression suite deterministik dan Chromium E2E lulus pada run #314.
- Fase 4: **dimulai — audit awal**. Matriks review dibuat; audit lore/design/engineering/assets/security masih berjalan. Tidak ada keputusan canon otomatis.
- Fase 5–7: belum dimulai.

## GitHub Actions baseline
- Workflow: .github/workflows/prototype-check.yml
- Runner: ubuntu-24.04 (standard GitHub-hosted runner).
- Run #314 / ID `50751088033` / commit `f9dc2965ed02e565eb5b66c808cf9db4054579a5` pada PR #1: **63 smoke tests lulus, 26 Chromium E2E lulus, 0 gagal**. Ini validasi branch fitur, belum masuk ke `main`.
- Browser E2E bukan uji Android fisik; audio state bukan bukti output speaker; CI bukan bukti deployment Worker.
- Standard GitHub-hosted runners untuk repository publik gratis, tetapi publikasi membuka kode dan seluruh riwayat Git kepada publik. Jangan ubah visibility sebelum security/publication gate Fase 4 minimal selesai.

## Public repository checklist

**Status terverifikasi:** repository sudah berstatus **Public** saat audit 2026-12-21. Karena itu, semua file dan riwayat Git yang dapat diakses publik harus diperlakukan sebagai materi publik. Audit penuh masih wajib; jangan menganggap repo aman hanya karena tidak menemukan file rahasia dari daftar nama.
- [ ] Audit seluruh riwayat commit, bukan hanya file pada HEAD.
- [ ] Secret scanning untuk token, credentials, private keys, .env, dump, backup, dan data pribadi.
- [ ] Pastikan tidak ada materi lore/dokumen yang memang harus tetap privat.
- [ ] Audit lisensi aset, font, audio, library, dan kontribusi.
- [ ] Periksa workflow permissions, third-party actions, dependency, dan artifact.
- [ ] Pastikan pemilik memahami bahwa public repo dapat di-clone/fork dan perubahan visibility tidak menarik kembali salinan yang sudah dibuat orang lain.
- [x] Verifikasi repository berstatus Public melalui GitHub API pada 2026-12-21. Ini status saat ini, bukan tindakan yang perlu diulang; semua konten dan riwayat tetap diperlakukan sebagai publik.

## Kebijakan laporan
Laporan signifikan mencantumkan: fase/milestone, perubahan konkret, test pass/fail, GitHub Actions run number, batas pengujian, dan progress meter fase. Jangan menampilkan persentase proyek keseluruhan tanpa denominator deliverable yang disepakati.

## Catatan audit awal Fase 4 — 2026-12-21
- Repository API mengonfirmasi `private=false` dan `visibility=public`; status Private pada dokumen lama tidak akurat.
- Tree HEAD memuat dokumen legacy `AI_HANDOVER.md.` yang bertentangan dengan handover aktif, serta file root `src/` dan `style.css` di samping runtime `public/`. Kepemilikan/fungsi file lama perlu dipastikan sebelum pemindahan/penghapusan.
- Workflow masih memakai `npm install` tanpa `package-lock.json`; reproduktibilitas dependency masih terbuka.
- Workflow kini menyatakan `permissions: contents: read`, timeout 25 menit, dan action dipin ke SHA immutable. Action checkout v5, setup-node v5, dan upload-artifact v6 memakai Node 24; telah diverifikasi melalui run #320–#324.
- Pemeriksaan daftar file HEAD tidak menemukan nama file `.env`, secret, atau private-key yang jelas. Ini **bukan** secret scan isi file/riwayat Git. Riwayat setidaknya melewati 200 commit; audit seluruh halaman riwayat belum selesai.
- Temuan lore terbuka tetap mengikuti `LORE_DATABASE.md`: sebab The Fracture, taksonomi Core, pemetaan Season 1, kesinambungan The Sovereign, ending Kaelen, dan status Void Cult.


## Status otoritatif terbaru — 2026-12-21, setelah run #324

- Branch aktif: `feature/combat-effects`; PR #1 menuju `main`, Draft, belum di-merge. Branch 19 commit di depan dan 0 di belakang `main`; `main` tidak diubah.
- Fase 3: selesai pada branch fitur; modul action/event/feedback terpisah dan browser regression suite lulus.
- Fase 4: audit berjalan. Run #324 / ID `50756334798` pada commit `e6f1071` lulus **63/63 smoke** dan **26/26 Chromium E2E**.
- Scan pola secret pada current tree telah mencakup 32 file teks/config/source tanpa temuan untuk pola yang diuji. Full-history scan, seluruh PII review, dan audit seluruh refs/binary/deleted blobs belum selesai.
- Run #325 sedang memvalidasi commit dokumentasi terbaru; jangan anggap lulus sebelum status Actions completed/success.
- Lockfile dan migrasi ke `npm ci`, lore-source traceability, provenance/SRI CDN, dan verifikasi deployment Cloudflare tetap terbuka.
- Fase 5 belum dimulai. Tidak ada keputusan canon atau penghapusan file legacy.

Catatan: bagian checklist/temuan historis di atas dipertahankan sebagai jejak audit. Status otoritatif terbaru dalam bagian ini mengoreksi pernyataan lama yang sudah tidak berlaku.


## Current-tree scan inventory correction — 2026-12-21

The initial 32-file heuristic scan omitted four CommonJS files due to its extension filter. A follow-up scanned `playwright.config.cjs`, `tests/prototype-smoke.test.cjs`, `tests/prototype.e2e.spec.cjs`, and `tests/serve.cjs`. The recursive tree contains 43 entries: 7 directories and 36 file blobs. Combined pattern-scan coverage is therefore **36/36 current tracked files**, with no matches for the checked patterns. This is not a full historical, semantic PII, or all-token-format audit.


## Status otoritatif terbaru — 2026-12-21, setelah run #328

- Fase 3 selesai pada branch `feature/combat-effects`; PR #1 masih Draft dan belum di-merge. `main` tetap tidak berubah.
- Run #328 / ID `50757709523` pada commit `aa71ae5`: lockfile generation + `npm ci` lulus, 63/63 smoke dan 26/26 Chromium E2E lulus.
- `package-lock.json` kini committed pada branch. Workflow memakai `npm ci --no-audit --no-fund` dari lockfile committed.
- Run #329 / ID `50757842588` sedang memvalidasi commit lockfile final; `npm ci` dan 63 smoke tests lulus, Chromium E2E masih berjalan pada pemeriksaan terakhir.
- Current-tree heuristic scan: 36/36 tracked file blobs, tanpa temuan pada pola yang diuji. Pemeriksaan riwayat nama-path tepat untuk sepuluh jalur berisiko tambahan tidak menemukan commit; ini bukan full history content scan.
- Full historical blob/deleted-file audit, semantic PII, asset provenance/SRI, lore-source traceability, dan verifikasi deployment Cloudflare masih terbuka.
- Fase 5 belum dimulai. Tidak ada keputusan canon atau penghapusan file legacy.


## Status otoritatif terbaru — 2026-12-21, setelah run #332

- Fase 3 selesai pada branch fitur. PR #1 masih Draft, belum di-merge; `main` tidak berubah.
- Dependency lockfile telah dibuat dari npm registry, committed, dan workflow memakai `npm ci`. Run #329 lulus 89/89.
- Phaser 3.80.1 CDN sekarang dipin dengan SHA-384 SRI dan `crossorigin="anonymous"`. Run #332 lulus **63/63 smoke** dan **26/26 Chromium E2E** setelah perubahan SRI.
- Smoke test kini juga mengunci keberadaan URL Phaser, atribut integrity, dan CORS mode. Run #333 menunggu validasi assertion tambahan.
- Current-tree pattern scan: 36/36 tracked blobs, tanpa temuan pada pola yang diuji. Exact-path history check untuk 22 nama berisiko pada `main` dan branch fitur tidak menemukan commit; ini bukan full history content scan.
- Fase 4 masih terbuka untuk full historical content/PII review, lore-source traceability, seluruh asset provenance/license review, dan verifikasi deployment Cloudflare.
- Fase 5 belum dimulai. Tidak ada perubahan canon atau penghapusan file legacy.


## Status otoritatif terbaru — 2026-12-21, setelah Git-history audit awal

- Fase 3 selesai pada branch fitur. PR #1 masih Draft, belum merge; `main` tidak berubah.
- Lockfile committed dan CI memakai `npm ci`; run #329 lulus 89/89.
- Phaser 3.80.1 dipin dengan SHA-384 SRI; run #332 lulus 89/89. Smoke assertion untuk SRI lolos pada run #334 (63/63 smoke; 26/26 Chromium E2E).
- License inventory tersedia di `THIRD_PARTY_NOTICES.md`: Phaser MIT, Playwright Apache-2.0, fsevents MIT optional.
- Git-history heuristic audit run #336 memeriksa 467/467 text blobs reachable dari refs checkout, 0 skipped, 0 findings pada 9 pattern families. Workflow kini menggunakan `--fail-on-findings`.
- Current-tree pattern scan: 36/36 tracked file blobs. Exact-path history checks: 22 nama risiko, tanpa matching commits.
- Sisa Fase 4: semantic PII review, konfirmasi ref coverage, lore-source traceability, audit lisensi/provenance aset produksi mendatang, dan verifikasi deployment Cloudflare.
- Estimasi progres Fase 4: **45%**. Fase 5 belum dimulai; canon dan file legacy tidak diubah.


## Status otoritatif terbaru — 2026-12-21, setelah run #336

- Fase 3 selesai pada branch fitur; PR #1 masih Draft, belum merge; `main` tidak berubah.
- Run #336 / ID `50759608021`: **467/467 text blobs** pada refs checkout diperiksa, 0 binary/oversized skipped, 0 heuristic findings; smoke 63/63 dan Chromium E2E 26/26 lulus.
- Current-tree scan terbaru mencakup **40/40 tracked file blobs** tanpa temuan pada pola yang diuji.
- Lockfile committed dan workflow memakai `npm ci`; Phaser 3.80.1 memakai SHA-384 SRI; third-party notices sudah ditambahkan.
- Run #337 memvalidasi mode `--fail-on-findings`. Semantic PII review, konfirmasi cakupan refs, lore-source traceability, lisensi/provenance aset produksi, dan Cloudflare deployment masih terbuka.
- Estimasi Fase 4: **47%**. Fase 5 belum dimulai; canon dan file legacy tidak diubah.


## Status otoritatif terbaru — 2026-12-21

- Arsip lore 28 file diverifikasi; `LORE_SOURCE_MATRIX.md` memetakan seluruh sumber dan konflik.
- `SEASON1_EPISODE_CHAPTER_MAP.md` kini memetakan 12 episode terhadap 10 bab novel. Episode 8 tidak memiliki padanan jelas; Episode 12 berbeda besar (gold Core vs violet Hybrid arc). Tidak ada canon yang diubah.
- Run #337–#342 GitHub Actions lulus; history scan 473–480 reachable text blobs, 0 findings; 63 smoke + 26 Chromium E2E per run.
- Current-tree scan 41/41 file blobs pada snapshot commit `5dea43a`; setelah file peta baru ditambahkan, scan terbaru perlu diperbarui.
- Cloudflare Workers Builds check gagal pada commit `5dea43a`, `a676b79`, dan `7a1b9a0`; alasan spesifik tidak tersedia pada ringkasan GitHub check. Ini terpisah dari GitHub Actions dan menjadi blocker deployment. Build settings tersimpan di Cloudflare Workers Builds, bukan `wrangler.jsonc`.
- Fase 4 estimasi **49%**. Sisa: full episode/timeline alignment, glossary Core, semantic PII/ref review, asset provenance, dan diagnosis Cloudflare build. PR #1 tetap Draft; `main` tidak berubah.


## Status otoritatif terbaru — 2026-12-21, setelah run #344

- Fase 3 selesai pada branch fitur. PR #1 tetap Draft dan belum merge; `main` tidak berubah.
- Run #344 / ID `50761965750`: 63/63 smoke + 26/26 Chromium E2E lulus. Git-history scanner enforced memeriksa 492 text blobs, 0 skipped, 0 heuristic findings.
- Current-tree heuristic scan pada commit `4ebff5b`: 42/42 file blobs, tanpa temuan pada pola yang diuji.
- Dependency lockfile + `npm ci`, Phaser SHA-384 SRI, dan third-party notices tersedia.
- Arsip lore 28 file terverifikasi; source matrix 28 file + 10 konflik; episode-to-chapter map Season 1 tersedia. Tidak ada canon yang diubah.
- Cloudflare Workers Builds check gagal pada commit terbaru `4ebff5b` (build `19c03d69-65c6-4846-816f-1fdbb6c0d5ca`), terpisah dari GitHub Actions yang lulus. Log privat belum tersedia, jadi deployment belum terverifikasi.
- Fase 4 estimasi **51%**. Sisa: semantic PII/ref review, keputusan pemilik atas konflik, asset provenance, dan diagnosis Cloudflare. Fase 5 belum dimulai.


## Status otoritatif terbaru — 2026-12-21, setelah run #346

- Run #346 / ID `50762773046`: 63/63 smoke + 26/26 Chromium E2E lulus; Git-history scan dengan fail-on-findings memeriksa 501 text blobs, 0 skipped, 0 temuan.
- Current-tree scan snapshot commit `a74c84f`: 43/43 file blobs, tanpa temuan pada pola yang diuji.
- Lore source: 28-file archive, source matrix, Season 1 episode map, dan cross-season continuity map C-11–C-20 tersedia. Semua konflik tetap terbuka tanpa perubahan canon.
- Cloudflare Workers Builds gagal pada commit terbaru `a74c84f`, build ID `697f8c95-d9ea-4f58-ac83-481573f2ce43`; log privat tidak tersedia dari GitHub check summary. Deployment belum terverifikasi.
- Fase 4 estimasi **52%**. Sisa: semantic PII/ref review, owner decisions, asset provenance, Cloudflare diagnosis. PR #1 Draft, belum merge; `main` tidak berubah.


## Status otoritatif terbaru — 2026-12-21, setelah run #347

- Run #347 / ID `50763344192`: 63/63 smoke + 26/26 Chromium E2E lulus; history scan enforced memeriksa 507 text blobs, 0 skipped, 0 temuan.
- Current-tree scan snapshot `a74c84f`: 43/43 file blobs, tanpa temuan pada pola yang diuji; history scan #347 juga mencakup perubahan dokumentasi setelah snapshot tersebut.
- Lore: 28-file archive, source matrix, Season 1 episode map, dan cross-season continuity map C-11–C-20 tersedia; tidak ada canon yang diubah.
- Cloudflare Workers Builds gagal pada commit terbaru `1d677ad`, build ID `d203f79d-b8fb-4c6f-9f07-207e2757c221`; log privat tidak tersedia dari GitHub. Deployment belum terverifikasi.
- Fase 4 estimasi **52%**. Sisa: semantic PII/ref review, owner decisions, asset provenance, Cloudflare diagnosis. PR #1 Draft, belum merge; `main` tidak berubah.


## Checkpoint otoritatif terbaru — 2026-12-21, commit 845c6b4

- GitHub Actions run #356 / ID `50778339510`: **success**. Smoke tests **63/63**, Chromium Playwright E2E **26/26**, total **89/89** lulus; 0 smoke test gagal dan 0 dilewati.
- History heuristic scan: **537 text blobs**, 0 binary/oversized skipped, 0 temuan pada sembilan keluarga pola credential. Ini bukan semantic PII review dan hanya mencakup blob yang reachable dari refs checkout.
- Cloudflare Workers Builds untuk head ini sukses; PR Preview terkonfirmasi Deployed: https://8927ad2d-aetherbound.danpra1991.workers.dev . Preview bukan production deployment.
- PR #1 tetap Draft, open, belum merged; branch `feature/combat-effects` berjarak 51 commit di depan dan 0 di belakang `main`. `main` tidak berubah.
- Fase 4 tetap **58%**. Owner decisions D-01–D-17 belum disetujui; tidak ada canon, legacy file, atau Git history yang diubah tanpa persetujuan. Fase 5 tetap ditahan.
- Batas validasi: Chromium CI bukan uji Android fisik; dispatch/state audio bukan bukti keluaran speaker; Preview bukan production deployment.
