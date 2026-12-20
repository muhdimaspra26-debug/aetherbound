# TECHNICAL GUIDE — AETHERBOUND

## Target
Game browser untuk Android dan PC. Prioritaskan kontrol sentuh, tampilan responsif, dan performa yang wajar pada perangkat Android.

## Teknologi
- Phaser 3 untuk framework game.
- JavaScript + HTML5 untuk implementasi.
- Cloudflare Pages untuk hosting frontend.
- Workers, D1, dan R2 hanya jika kebutuhan backend/data/aset sudah jelas.

## Prototype 0.1
File implementasi:
- index.html: halaman browser dan pemanggilan Phaser 3 CDN.
- style.css: tata letak halaman dan tombol kontrol sentuh.
- src/main.js: scene eksplorasi, arena placeholder, karakter placeholder, gerak keyboard/touch, dan interaksi penanda.

Saat ini Phaser dimuat dari CDN jsDelivr; prototype belum memiliki bundler atau proses build. Untuk deployment statis awal, root repository berisi index.html sehingga konfigurasi Pages dapat memakai root directory dan tanpa build command. Verifikasi pengaturan aktual pada dashboard Cloudflare sebelum deployment.

## Tahapan
1. Muat prototype pada browser live.
2. Uji Android dan PC.
3. Perbaiki input dan skala layar.
4. Tambahkan interaksi reusable.
5. Tambahkan battle prototype.
6. Setelah stabil, tentukan apakah perlu build pipeline.
7. Tambahkan backend online hanya sesuai kebutuhan.

## Prinsip
- Hindari arsitektur kompleks sebelum dibutuhkan.
- Pisahkan data, logika, scene, dan aset secara bertahap.
- Jangan taruh secret/API key di frontend atau repository.
- Validasi aksi penting di server saat fitur online dibuat.
- Periksa lisensi aset pihak ketiga.
- Bentuk arena/karakter saat ini hanya placeholder, bukan aset final atau canon.
