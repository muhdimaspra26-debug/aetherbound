# PROJECT STATUS — AETHERBOUND

**Status umum:** Prototype 0.4 berhasil diuji pengguna pada Android. Infrastruktur pemeriksaan otomatis awal telah ditambahkan ke repository; hasil CI pertama menunggu eksekusi GitHub Actions.
**Branch:** main
**Target:** Browser Android dan PC

## Milestone selesai
- [x] Prototype 0.1: game termuat, kontrol sentuh, interaksi penanda.
- [x] Prototype 0.2: interaksi reusable, NPC/terminal/penanda uji, dialog multi-halaman.
- [x] Prototype 0.3: tracker tiga objektif eksplorasi.
- [x] Prototype 0.4: collision terhadap delapan reruntuhan.
- [x] Pengguna mengonfirmasi fitur 0.1–0.4 berjalan pada Android.
- [x] Menambahkan Node.js smoke tests dan GitHub Actions workflow untuk push/PR ke main.

## Validasi otomatis
Workflow `.github/workflows/prototype-check.yml` menjalankan `node --test tests/prototype-smoke.test.cjs`.
Cakupan: sintaks JavaScript, urutan pemuatan Phaser, kontrol mobile, fitur interaksi/dialog/quest, collision/batas arena, dan konfigurasi direktori aset Cloudflare.
**Status:** file test dan workflow sudah ada; hasil run pertama belum diverifikasi.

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
