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
- [ ] Ubah visibility ke Public melalui GitHub Settings oleh pemilik repo, lalu verifikasi badge Public dan jalankan workflow ulang.

## Kebijakan laporan
Laporan signifikan mencantumkan: fase/milestone, perubahan konkret, test pass/fail, GitHub Actions run number, batas pengujian, dan progress meter fase. Jangan menampilkan persentase proyek keseluruhan tanpa denominator deliverable yang disepakati.

## Catatan audit awal Fase 4 — 2026-12-21
- Repository API mengonfirmasi `private=false` dan `visibility=public`; status Private pada dokumen lama tidak akurat.
- Tree HEAD memuat dokumen legacy `AI_HANDOVER.md.` yang bertentangan dengan handover aktif, serta file root `src/` dan `style.css` di samping runtime `public/`. Kepemilikan/fungsi file lama perlu dipastikan sebelum pemindahan/penghapusan.
- Workflow memakai `npm install` dan belum ditemukan `package-lock.json`; reproduktibilitas dependency perlu diperbaiki setelah audit dampak.
- Workflow belum menyatakan blok `permissions` minimum eksplisit dan menggunakan action bertag mayor (`@v4`); perlu review permission/supply-chain.
- Pemeriksaan daftar file HEAD tidak menemukan nama file `.env`, secret, atau private-key yang jelas. Ini **bukan** secret scan isi file/riwayat Git. Riwayat setidaknya melewati 200 commit; audit seluruh halaman riwayat belum selesai.
- Temuan lore terbuka tetap mengikuti `LORE_DATABASE.md`: sebab The Fracture, taksonomi Core, pemetaan Season 1, kesinambungan The Sovereign, ending Kaelen, dan status Void Cult.
