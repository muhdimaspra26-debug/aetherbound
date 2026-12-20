# AETHERBOUND — AI HANDOVER

## Identitas dan status
- Original Adventure Story RPG.
- Repository: muhdimaspra26-debug/aetherbound, branch main.
- Prototype 0.1–0.4 telah digunakan dan dikonfirmasi berhasil oleh pengguna pada Android.
- Automated smoke test awal dan GitHub Actions workflow telah ditambahkan; CI run pertama belum diverifikasi.

## Dokumen wajib
README.md, PROJECT_STATUS.md, NEXT_TASK.md, GAME_DESIGN.md, LORE_DATABASE.md, TECHNICAL_GUIDE.md.

## Baseline game
- Adventure Story RPG, bukan PvP-first.
- Visual 2.5D HD pixel art; eksplorasi top-down 3/4; battle side-view 2.5D.
- Combat hybrid real-time (AI/perilaku otomatis + perintah taktis/manual).
- Party aktif 3 karakter; roster aliansi maksimal 15 termasuk Kaelen.
- Rekrut sekutu lewat cerita/NPC/quest, bukan gacha karakter.
- Gacha equipment; equipment juga dari drop, crafting, quest, boss.
- Kaelen adaptif, bukan terbaik mutlak di semua hal.

## Teknologi
- Browser Android/PC; Phaser 3 + JavaScript + HTML5.
- File game di public/; Wrangler menerbitkan ./public.
- Cloudflare Worker: https://aetherbound.danprap1991.workers.dev
- GitHub Actions: .github/workflows/prototype-check.yml
- Smoke tests: tests/prototype-smoke.test.cjs

## Pengujian
- Pengguna mengonfirmasi prototype 0.1–0.4 berjalan di Android.
- Smoke tests mencakup parsing JS, pemuatan Phaser, kontrol mobile, fitur interaksi/dialog/quest, collision, dan direktori aset.
- Tes tersebut statis/struktural; bukan simulasi browser. Hasil CI pertama belum diverifikasi.
- Uji PC dan browser otomatis end-to-end belum dilakukan.

## Cara bekerja
Pemilik pemula, menggunakan Android dan memiliki kuota lampiran terbatas. Kerjakan secara mandiri melalui GitHub, jalankan simulasi/pengujian yang tersedia, dan berikan laporan saja. Jangan sering meminta screenshot atau pengujian manual. Jujur membedakan pemeriksaan kode, tes otomatis, dan browser runtime. Jangan mengubah lore tanpa persetujuan.

## Lore
Arsip 28 file telah diaudit dan diringkas di LORE_DATABASE.md. Season 3 revisi dan Season 4 final diprioritaskan atas draft lama. The Weaver terbaru adalah Bio-Digital Maintenance Unit / Unit 00 - Nexus Custodian. Konflik lore yang belum diputuskan harus tetap terbuka. NFT/marketplace bukan keputusan implementasi game.
