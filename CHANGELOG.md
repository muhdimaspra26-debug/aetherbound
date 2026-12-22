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


## 2026-12-22 — Phase 4 hardening

- Merged PR #13: extracted combat feedback mapping into a pure module and preserved ability target identity for multi-enemy presentation.
- Merged PR #14: recursively froze nested world configuration, added nested immutability regression guards, added Chromium touchscreen coverage for battle attack/Arc Pulse/dodge, and improved narrow-screen action wrapping.
- Closed legacy PR #5 as superseded by the merged PR #12 asset runtime adapters; no old divergent history was merged.
- Started PR #15 to restore reachable Git-history heuristic scanning to CI with full available refs, machine-readable artifact reporting, and fail-on-findings behavior.
- Ported Phase 4 source traceability maps and owner decision docket into a dedicated documentation branch; no canon or source manuscripts changed.
