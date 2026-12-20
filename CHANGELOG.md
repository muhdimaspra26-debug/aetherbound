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
