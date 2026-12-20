# PROJECT STATUS — AETHERBOUND

**Status umum:** Prototype eksplorasi 0.1 berhasil di-deploy dan diuji pada Android. Kode prototype 0.2 sudah dikirim ke GitHub; deployment otomatis dan pengujian versi 0.2 belum diverifikasi.
**Branch:** main
**Target:** Browser Android dan PC

## Selesai
- [x] Repository GitHub private dan koneksi GitHub ChatGPT terverifikasi.
- [x] Arsip lore 28 file ditinjau dan diringkas di LORE_DATABASE.md.
- [x] Dokumentasi fondasi, handover, status, dan changelog dibuat.
- [x] Prototype Phaser 3 tersedia di public/index.html, public/style.css, public/src/main.js.
- [x] Wrangler menerbitkan hanya folder public sebagai static assets.
- [x] Cloudflare Workers Builds berhasil menjalankan deployment 0.1; workers.dev diaktifkan.
- [x] Website 0.1 berhasil dibuka pada browser Android.
- [x] Pengguna mengonfirmasi kontrol sentuh menggerakkan karakter.
- [x] Pengguna mengonfirmasi interaksi penanda menampilkan pesan.
- [x] Kode prototype 0.2 ditambahkan: sistem interaksi reusable berbasis data untuk penanda, terminal uji, dan NPC uji.
- [x] Dialog multi-halaman dengan tombol INTERAKSI / tombol E / SPACE ditambahkan.
- [x] Gerakan pemain dihentikan selama dialog terbuka.
- [x] Indikator objek terdekat dan efek cahaya lingkungan sederhana ditambahkan.
- [x] Label halaman diperbarui menjadi Prototype 0.2.

## Belum diverifikasi
- [ ] Cloudflare menyelesaikan deployment otomatis dari commit prototype 0.2.
- [ ] Dialog NPC uji dapat dibuka dan dilanjutkan pada Android.
- [ ] Interaksi terminal uji dan penanda dapat digunakan.
- [ ] Kontrol sentuh tetap berjalan baik pada 0.2.
- [ ] Uji tampilan dan kontrol pada PC.
- [ ] Aset visual final, quest sungguhan, battle, save, dan backend belum dibuat.

## Catatan deployment
Worker bernama aetherbound menggunakan repository GitHub dan workers.dev. URL: https://aetherbound.danprap1991.workers.dev. Jangan mengubah proyek undangan pernikahan lama.

## Catatan prototype
Semua bentuk visual dan dialog NPC/terminal pada versi 0.2 adalah placeholder teknis, bukan karakter, lokasi, atau dialog canon. Phaser dimuat melalui CDN eksternal. Tidak ada sistem akun atau data pemain.

## Lore
LORE_DATABASE.md adalah ringkasan sumber dan konflik yang belum diputuskan. Tidak ada konflik lore yang diselesaikan atau diubah pada milestone ini.
