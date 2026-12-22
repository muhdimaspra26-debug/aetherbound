# PHASE 4 — DECISION CONSOLIDATION

Tanggal: 2026-12-23  
Basis: `PHASE4_OWNER_DECISION_DOCKET.md`, `LORE_SOURCE_MATRIX.md`, dan `CROSS_SEASON_CONTINUITY_MAP.md`.

## Tujuan

Mengurangi beban keputusan tanpa mengubah canon secara sepihak. Docket D-01–D-17 tetap menjadi daftar ID otoritatif; dokumen ini mengelompokkan keputusan yang saling terkait, menetapkan apa yang dapat dikerjakan tim tanpa persetujuan, dan memisahkan keputusan yang benar-benar membutuhkan pemilik.

**Tidak ada usulan di bawah ini yang otomatis menjadi canon.** Tidak ada naskah, lore, sejarah Git, atau file legacy yang diubah oleh dokumen ini.

## 1. Status integrasi yang sudah terverifikasi

- PR #16 telah di-merge ke `main` melalui squash pada commit `3602201ccc16ed83089491bdefaf1f608cc944a6`.
- Post-merge GitHub Actions run #512 / ID `51125051670` selesai **success**.
- Job `smoke-tests` seluruhnya selesai sukses: reachable-history heuristic audit, upload audit artifact, npm setup/install, modular asset validation, **95/95 Node smoke tests**, Chromium install, **28/28 Chromium E2E**, dan diagnostics upload.
- Hasil tersebut adalah validasi CI pada main. Itu bukan bukti perangkat Android fisik, speaker fisik, atau endpoint produksi Cloudflare.

## 2. Apa yang dapat ditangani tanpa keputusan canon

Asisten dapat melanjutkan secara mandiri untuk:
1. Audit konsistensi istilah, tautan sumber, metadata, struktur registri, dependency, dan test coverage.
2. Menyusun proposal editorial terpisah dengan kutipan sumber dan diff yang dapat ditinjau.
3. Menandai entitas yang tidak didukung outline terbaru sebagai **unconfirmed / archival / deferred**, tanpa menghapusnya dan tanpa memasukkannya ke canon aktif.
4. Memisahkan nilai naratif dari balancing runtime, dan menjaga fixture uji tetap non-canon.
5. Memperbaiki dokumentasi teknis, test, dan bug runtime yang tidak mengubah cerita atau keputusan produk.
6. Menyiapkan sanitasi metadata atau paket publikasi sebagai proposal; tidak menerbitkan arsip sumber mentah sebelum pemeriksaan metadata selesai.

Pekerjaan tersebut tidak perlu menunggu D-01–D-14. Setiap perubahan yang berpotensi mengubah makna cerita tetap ditahan pada draft/proposal sampai disetujui.

## 3. Paket keputusan pemilik — 14 ID diringkas menjadi 6 pembahasan

Pengelompokan mengurangi bolak-balik, tetapi setiap ID tetap dapat disetujui atau ditolak secara terpisah.

### Paket A — Kronologi, adaptasi, dan identitas proyek (D-01, D-02, D-06, D-08, D-09)

- **D-01:** Urutan sebab-akibat The Fracture, kegagalan reaktor kuno, eksperimen/sabotase Aether-Corp, dan sistem pembersihan Void.
- **D-02:** Hubungan outline 12 episode S1 dengan Web Novel Bab 1–10, termasuk lokasi union Shard pertama.
- **D-06:** Apakah flagship Sovereign S1 dan Project Sovereign S4 adalah platform/proyek yang sama; bedakan kapal, proyek, dan subsistem server.
- **D-08:** Apakah The Purge dan protokol cleansing Void adalah sistem yang sama atau protokol berbeda dengan relasi historis.
- **D-09:** Label peristiwa finale S4 (Hard Reset/Hard Reboot) dan batas kesinambungan kesadaran Kaelen.

**Default editorial untuk dipertimbangkan:** pertahankan outline final per season sebagai kerangka episode; perlakukan novel sebagai ekspansi adaptasi sampai pemetaan disetujui; bedakan nama peristiwa dari nama operasi; jangan menyatukan protokol hanya karena kemiripan istilah. Tidak ada default ini yang aktif tanpa persetujuan.

### Paket B — Taksonomi Core, Relik, dan metrik sistem (D-03, D-04, D-14)

- **D-03:** Status/provenance/kelas Core biru dan merah serta input Hybrid.
- **D-04:** Relasi Celestial Core, Celestial Relic, Frame, dan Omni-Anchor.
- **D-14:** Batas DCR stability, Neural Bridge integrity, Frame stability, thermal load, dan risiko biologis host.

**Default editorial untuk dipertimbangkan:** pisahkan kategori berdasarkan fungsi (provenance, kelas daya, status aktivasi, komposit); pisahkan sumber energi, chassis, dan sistem terintegrasi; jangan menyamakan stabilitas perangkat dengan keselamatan biologis. Angka naratif tidak otomatis menjadi balancing gameplay.

### Paket C — Karakter dan entitas yang statusnya belum eksplisit (D-07, D-10, D-11)

- **D-07:** Konsekuensi pengorbanan taktis Elara dan penjelasan kesinambungan hingga S4.
- **D-10:** Status Void Cult yang muncul di katalog tetapi tidak di outline S4 final.
- **D-11:** Status Great Vault setelah tidak muncul dalam outline S3 revisi dan S4 final.

**Default editorial untuk dipertimbangkan:** jangan menyimpulkan kematian Elara dari kata “sacrifice” saja; tandai Void Cult sebagai archival/unconfirmed; tandai Great Vault sebagai deferred/undetermined, bukan dihapus. Ini hanya status dokumentasi konservatif dan tidak menambahkan adegan/backstory.

### Paket D — Cakupan produk dan fitur online (D-12)

- Putuskan apakah NFT/blockchain, persistent marketplace, dan MMO raid adalah kebutuhan produk.
- **Default teknis sementara:** tidak membangun dependensi blockchain/NFT atau arsitektur MMO raid sebelum kebutuhan produk disetujui. Ini menjaga scope tanpa mengasumsikan model single-player, online ringan, atau MMO sebelum persyaratan konektivitas dan multiplayer diputuskan.

### Paket E — Registri lokasi, faksi, entitas, resource (D-13)

- Kunci klasifikasi The Bastion, Ghost Market, Rift-Site 07, Nova Hope, Void Essence, The Hollow King, Celestial Shards, dan Heart of the Void.
- **Default editorial:** registri boleh disiapkan dengan label kelas yang didukung teks sumber; lokasi geografis, relasi faksi, fungsi, dan backstory yang tidak eksplisit harus tetap kosong/unknown. Tidak mengarang data untuk melengkapi tabel.

### Paket F — Penyesuaian Web Novel Weaver (D-05)

- Profil terbaru, dokumen Anti-TVA, dan outline final S4 mendukung arah Weaver sebagai Bio-Digital Maintenance Unit / Unit 00.
- Bab 9 masih menyimpan penggambaran lama dan catatan internal untuk penyesuaian.
- **Tindakan aman sekarang:** siapkan patch editorial terpisah beserta before/after dan dampak kontinuitas; jangan mengubah naskah sumber sampai pemilik menyetujui.

## 4. Keputusan yang memang wajib eksplisit

| ID | Keputusan | Mengapa tidak boleh diasumsikan |
|---|---|---|
| D-15 | Rewrite public Git history | Mengubah commit SHA dan berpengaruh ke clone/fork/refs; scanner saat ini tidak menghapus sejarah lama. |
| D-16 | Archive atau delete root `index.html`, `src/`, `style.css` | Penghapusan/relokasi materi publik tidak boleh dilakukan hanya berdasarkan asumsi bahwa runtime aktif memakai `public/`. |
| D-17 | Visibilitas repository | **Selesai: repository tetap Public** sesuai keputusan pemilik. Ini tidak otomatis menyetujui seluruh isi historis untuk publikasi. |

D-15 dan D-16 tidak memblokir pekerjaan teknis, audit semantik, atau pembersihan dokumentasi non-destruktif. Keduanya hanya memblokir tindakan spesifik yang berisiko tersebut.

## 5. Urutan kerja lanjutan

1. Selesaikan sinkronisasi status dokumen pasca-PR #16 dan run #512.
2. Lanjutkan audit semantic publication review secara bertahap, mulai dari current HEAD lalu reachable history; jangan menyamakan hasil heuristic scan dengan clearance semantik.
3. Siapkan patch editorial Weaver sebagai proposal terpisah.
4. Lengkapi registri sumber tanpa mengarang klasifikasi yang tidak didukung.
5. Audit aset produksi: tujuh manifest masih kosong; provenance/licensing tetap wajib untuk setiap aset yang diajukan.
6. Verifikasi deployment/runtime melalui bukti Cloudflare yang otoritatif dan endpoint independen bila akses tersedia.
7. Minta keputusan pemilik hanya ketika paket A–F siap dengan opsi singkat dan bukti sumber; D-15/D-16 diminta terpisah karena sifat destruktif.

## 6. Dampak pada progres fase

Dokumen ini merapikan jalur keputusan, bukan menutup konflik canon. Persentase Phase 4 **tidak dinaikkan** hanya karena docket dikelompokkan atau CI PR #16 sukses. Phase 5 tetap tertahan sampai exit criteria Phase 4 benar-benar dipenuhi.

## 7. Guardrails

- Repository tetap Public.
- Perubahan melalui feature branch dan PR ke `main`; jangan commit langsung ke `main`.
- Tidak ada force-push, history rewrite, penghapusan root legacy, atau perubahan canon tanpa dasar/otorisasi yang sesuai.
- Pertahankan sumber asli; proposal editorial harus terpisah dan dapat dibandingkan.
- Setiap laporan membedakan static review, automated CI/browser, physical-device validation, dan production verification.
