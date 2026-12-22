# CHANGELOG — AETHERBOUND

## 2026-12-21
- Prototype 0.1 berhasil di-deploy dan diuji pada Android.
- Prototype 0.2 menambahkan interaksi reusable, NPC/terminal uji, dan dialog multi-halaman; pengguna mengonfirmasi berfungsi.
- Prototype 0.3 menambahkan tracker tiga objektif; pengguna mengonfirmasi berfungsi.
- Prototype 0.4 menambahkan collision delapan reruntuhan; pengguna mengonfirmasi berfungsi.
- Menambahkan `tests/prototype-smoke.test.cjs` menggunakan Node.js built-in test runner.
- Menambahkan GitHub Actions workflow `.github/workflows/prototype-check.yml` untuk menjalankan smoke tests pada push dan pull request ke main.
- Hasil eksekusi CI pertama menunggu verifikasi; tes statis bukan pengujian browser runtime.

## 2026-12-20
- Repository GitHub private aetherbound terhubung ke konektor GitHub ChatGPT.
- Menambahkan dokumentasi fondasi proyek.


## Refactor fondasi logic
- Menambahkan `public/src/game-logic.js` untuk perhitungan gerak/collision dan progres quest yang dapat diuji secara terpisah.
- `public/src/main.js` menggunakan helper tersebut; `index.html` memuat modul sebelum scene Phaser.
- Menambah unit test untuk collision/batas, gerak diagonal, dan penyelesaian objektif quest.
- CI untuk commit refactor terbaru belum terdeteksi pada pemeriksaan terakhir; verifikasi berikutnya tetap wajib.


## Interaksi dan dialog teruji
- Menambahkan helper `advanceDialog` untuk perpindahan halaman dialog dan kondisi penutupan.
- Menambahkan `findNearestInteractable` untuk memilih objek terdekat dalam jangkauan.
- Scene Phaser memakai kedua helper; unit test mencakup urutan dialog, penutupan dialog, pemilihan objek terdekat, dan kondisi tanpa target.
- Hasil CI untuk commit helper gerak/quest sebelumnya: berhasil. Hasil CI untuk perubahan terbaru masih menunggu verifikasi.


## 2026-12-21 — Combat architecture stabilization
- Extracted pure combat action resolution, combat event derivation, and audio/visual feedback descriptors into separate modules.
- Phaser battle scene now adapts presentation descriptors to audio and Phaser effects; Arc Pulse visual feedback follows the event target ID.
- Fixed the Arc Pulse effect observability/lifecycle regression found by Chromium E2E.
- GitHub Actions run #314: 63/63 smoke tests and 26/26 Chromium E2E passed.
- Work is on `feature/combat-effects` and proposed through PR #1; no merge to `main` performed.
- Began Phase 4 review; no lore/canon changes.


## 2026-12-22 — Return to core Aetherbound development

- Removed the experimental Sektor 9 arena mode, its runtime adapter, UI controls, dedicated tests, and CSS.
- Preserved exploration, standard combat, party tactics, multi-enemy AI, aggro, and Arc Pulse.
- Run #392 passed 63/63 smoke tests and 27/27 Chromium E2E tests after removal.
- Added core-only runtime and immutable battle API regression guards; run #393 is validating those latest tests.
