# PROJECT STATUS — AETHERBOUND

**Status umum:** Prototype 0.4 berhasil diuji pengguna pada Android. Refactor helper, dialog, target interaksi, dan regression test sudah ada di `main`. Ditemukan dan diperbaiki bug normalisasi gerak diagonal ganda. GitHub Actions run #26 untuk perbaikan dan regression test tersebut berhasil.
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
- [x] Memisahkan perpindahan halaman dialog dan pemilihan target interaksi terdekat ke helper yang dapat diuji.\n- [x] Memperbaiki normalisasi gerak diagonal agar hanya dilakukan sekali.\n- [x] Menambahkan regression test untuk target prompt interaksi dan normalisasi diagonal.\n- [x] Menambahkan `VISUAL_AUDIO_PRODUCTION_PLAN.md` sebagai rencana produksi tanpa mengubah canon.

- [x] Memisahkan konfigurasi dunia eksplorasi ke `public/src/world-config.js`: ukuran 960×540, grid referensi 48 unit, batas arena, titik awal, obstacle, lampu, dan urutan depth layer.\n- [x] Menerapkan depth sorting berbasis posisi Y untuk pemain dan objek interaktif; UI/dialog berada pada layer terpisah di atas dunia.\n- [x] Menambahkan regression test untuk konfigurasi grid, urutan layer, dan pemuatan modul konfigurasi.\n\n## Validasi otomatis
Workflow `.github/workflows/prototype-check.yml` menjalankan `node --test tests/prototype-smoke.test.cjs`.
Cakupan: sintaks JavaScript, urutan pemuatan Phaser, kontrol mobile, fitur interaksi/dialog/quest, collision/batas arena, dan konfigurasi direktori aset Cloudflare.
**Status:** GitHub Actions run #23 berhasil untuk perubahan dialog/pemilihan target. Perbaikan normalisasi diagonal dan regression test terbaru lulus pada GitHub Actions run #26 (job `smoke-tests`: success). Smoke tests bukan pengganti uji browser/Android.

## Belum dibuat
- [ ] Uji browser otomatis end-to-end (Playwright belum dipasang).
- [ ] Uji PC.
- [ ] Aset visual final, quest canon, battle, save, dan backend.

## Deployment
Worker: aetherbound — https://aetherbound.danprap1991.workers.dev
Wrangler menerbitkan hanya folder `public/`. Jangan mengubah proyek undangan pernikahan lama.

## Catatan prototype
Objek, dialog, dan tugas versi 0.2–0.4 adalah placeholder teknis non-canon. Progres tugas uji hanya tersimpan selama sesi browser. Phaser dimuat melalui CDN. Tidak ada akun atau data pemain.

## Lore
LORE_DATABASE.md adalah ringkasan sumber dan konflik yang belum diputuskan. Jangan mengubah canon tanpa persetujuan.
