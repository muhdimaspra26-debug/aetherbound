# TECHNICAL GUIDE — AETHERBOUND

## Target
Game browser untuk Android dan PC. Prioritaskan kontrol sentuh, tampilan responsif, dan performa yang wajar pada perangkat Android.

## Teknologi
- Phaser 3 untuk framework game.
- JavaScript + HTML5 untuk implementasi.
- GitHub sebagai sumber kode.
- Cloudflare Workers Builds untuk deployment awal static assets.
- Workers, D1, dan R2 hanya jika kebutuhan backend/data/aset sudah jelas.

## Prototype 0.1
File implementasi yang diterbitkan:
- public/index.html: halaman browser dan pemanggilan Phaser 3 CDN.
- public/style.css: tata letak halaman dan tombol kontrol sentuh.
- public/src/main.js: scene eksplorasi, arena placeholder, karakter placeholder, gerak keyboard/touch, dan interaksi penanda.

## Cloudflare Workers Builds
- Root config: wrangler.jsonc.
- Static asset directory: ./public.
- Build command: kosong (tidak ada bundler/build step).
- Deploy command: npx wrangler deploy.
- Wrangler config mengatur agar hanya isi folder public yang diterbitkan sebagai aset website; dokumen lore dan file proyek di luar folder itu tidak dipublikasikan sebagai static assets.
- Phaser dimuat dari CDN jsDelivr; koneksi internet dibutuhkan untuk mengambil library tersebut.

## Tahapan
1. Deploy melalui Workers Builds.
2. Buka URL hasil deployment di Android.
3. Uji gerakan, tombol sentuh, dan interaksi.
4. Uji tampilan di PC.
5. Perbaiki bug sebelum menambah fitur.
6. Tambahkan interaksi reusable, lalu battle prototype.
7. Tambahkan backend online hanya sesuai kebutuhan.

## Prinsip
- Hindari arsitektur kompleks sebelum dibutuhkan.
- Pisahkan data, logika, scene, dan aset secara bertahap.
- Jangan taruh secret/API key di frontend atau repository.
- Validasi aksi penting di server saat fitur online dibuat.
- Periksa lisensi aset pihak ketiga.
- Bentuk arena/karakter saat ini hanya placeholder, bukan aset final atau canon.
