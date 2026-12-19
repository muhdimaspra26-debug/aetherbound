# TECHNICAL GUIDE — AETHERBOUND

## Target Awal
Game browser yang dapat dimainkan melalui Android dan PC. Prioritaskan kontrol sentuh yang nyaman dan performa yang wajar pada perangkat Android.

## Arah Teknologi
- Phaser 3: framework game 2D berbasis JavaScript.
- JavaScript + HTML5: implementasi awal.
- Cloudflare Pages: hosting/deployment frontend.
- Cloudflare Workers: backend/API jika diperlukan.
- Cloudflare D1: database relasional jika diperlukan.
- Cloudflare R2: penyimpanan file/aset jika diperlukan.

Teknologi backend belum wajib dipasang pada prototype pertama. Pilih komponen hanya ketika ada kebutuhan nyata.

## Strategi Pengembangan
1. Buat prototype lokal/browser sekecil mungkin.
2. Pastikan game dapat dimuat dan menerima input.
3. Tambahkan scene dan kontrol pemain.
4. Tambahkan interaksi sederhana.
5. Tambahkan battle prototype.
6. Setelah prototype stabil, hubungkan deployment Cloudflare Pages.
7. Tambahkan backend dan fitur online secara bertahap.

## Prinsip Implementasi
- Hindari arsitektur kompleks sebelum dibutuhkan.
- Pisahkan data, logika game, scene, dan aset secara bertahap.
- Jangan menaruh secret/API key di kode frontend atau repository publik.
- Validasi input dan aksi penting di server ketika fitur online dibuat.
- Jangan membuat leaderboard atau ekonomi online yang bisa dimanipulasi hanya dari client.
- Periksa lisensi aset pihak ketiga.

## Struktur Folder Awal yang Disarankan
Struktur ini adalah usulan awal, bukan kondisi repository saat ini:

```text
aetherbound/
├── README.md
├── AI_HANDOVER.md
├── PROJECT_STATUS.md
├── GAME_DESIGN.md
├── LORE_DATABASE.md
├── TECHNICAL_GUIDE.md
├── CHANGELOG.md
├── NEXT_TASK.md
├── docs/
├── assets/
└── game/
```

## Deployment
Cloudflare Pages akan dihubungkan ke repository GitHub setelah prototype awal siap. Konfigurasi build dan output directory harus mengikuti struktur source code yang benar-benar dibuat; jangan mengarang pengaturan build sebelum proyek Phaser dibuat dan diuji.
