# AETHERBOUND — AI HANDOVER

Titik awal untuk AI/sesi berikutnya. Baca dokumen wajib sebelum mengubah kode atau keputusan proyek.

## Identitas
- Nama: Aetherbound
- Jenis: Original Adventure Story RPG
- Status: Prototype 0.1 telah di-deploy dan diuji pada Android. Kode prototype 0.2 telah dikirim ke main; deployment/pengujian 0.2 menunggu verifikasi.
- Repository: muhdimaspra26-debug/aetherbound
- Branch: main

## Dokumen wajib
README.md, PROJECT_STATUS.md, NEXT_TASK.md, GAME_DESIGN.md, LORE_DATABASE.md, TECHNICAL_GUIDE.md.

## Baseline game
- Adventure Story RPG, bukan PvP-first.
- Visual 2.5D HD pixel art; eksplorasi top-down 3/4; battle side-view 2.5D.
- Combat hybrid real-time (AI/perilaku otomatis + perintah taktis/manual).
- Party aktif 3 karakter; roster aliansi maksimal 15 termasuk Kaelen.
- Rekrut sekutu lewat NPC, cerita, side quest, recruitment quest, syarat, dan pilihan; tidak ada gacha karakter.
- Gacha untuk equipment; equipment juga dari drop, crafting, quest, boss, dan aktivitas lain.
- Kaelen adaptif dan kompatibel dengan banyak equipment, bukan terbaik mutlak di semua hal.
- Konten rencana: NPC, quest, kota, dungeon, boss, final boss, markas, rekrutan, job/spesialisasi.
- Leaderboard global direncanakan; PvP langsung bukan prioritas awal.
- Inspirasi hanya tingkat konsep; IP dan aset harus orisinal.

## Teknologi dan deployment
- Target browser Android dan PC.
- Phaser 3 + JavaScript + HTML5.
- File game di public/; wrangler.jsonc menerbitkan ./public sebagai static assets.
- Cloudflare Workers Builds: Build command kosong; Deploy command npx wrangler deploy.
- Worker publik melalui workers.dev; jangan mengubah proyek undangan pernikahan lama.
- Workers, D1, dan R2 hanya ditambahkan saat kebutuhan jelas.

## Pengujian terkonfirmasi
- Deployment 0.1 berhasil dan website terbuka di Android.
- Kontrol arah sentuh dan interaksi penanda 0.1 berhasil menurut konfirmasi pengguna.
- Pengujian PC belum dikonfirmasi.
- Kode 0.2 menambah sistem interaksi reusable, NPC/terminal uji, dialog multi-halaman, dan indikator target. Deployment/pengujian 0.2 belum diverifikasi.

## Cara bekerja dengan pemilik
Pemilik pemula dalam pemrograman, menggunakan ChatGPT Free dan Android. Gunakan Bahasa Indonesia sederhana dan instruksi kecil. Kerjakan kode langsung melalui GitHub bila memungkinkan. Jangan terlalu sering meminta screenshot karena kuota lampiran terbatas; utamakan laporan teks dan minta gambar hanya bila benar-benar perlu untuk mendiagnosis masalah visual/UI. Jangan mengubah desain/lore tanpa persetujuan.

## Status arsip lore
- Arsip Aetherbound_Project_Data_Lengkap.zip diterima dan diaudit; 28 file.
- LORE_DATABASE.md merangkum lore dan konflik yang belum diputuskan.
- Season 3 revisi dan Season 4 final diprioritaskan atas draft lama.
- The Weaver terbaru: Bio-Digital Maintenance Unit / Unit 00 - Nexus Custodian. Deskripsi wanita/alat tenun di Web Novel Bab 9 adalah versi lama yang perlu revisi editorial.
- NFT/marketplace dalam materi naratif bukan keputusan implementasi; baseline game tidak menetapkan blockchain/NFT.
- Jangan menyelesaikan konflik lore dengan tebakan.

## Kontinuitas
Periksa repository sebelum mengubah kode. Setelah milestone, perbarui PROJECT_STATUS.md, NEXT_TASK.md, CHANGELOG.md, dan handover. Jangan mengklaim fitur, tes, atau deployment berhasil tanpa verifikasi.
