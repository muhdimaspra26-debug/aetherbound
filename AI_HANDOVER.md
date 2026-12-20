# AETHERBOUND — AI HANDOVER

Titik awal untuk AI/sesi berikutnya. Baca dokumen wajib sebelum mengubah kode atau keputusan proyek.

## Identitas
- Nama: Aetherbound
- Jenis: Original Adventure Story RPG
- Status: Prototype eksplorasi browser 0.1 berhasil di-deploy dan diuji pada Android.
- Repository: muhdimaspra26-debug/aetherbound
- Branch: main

## Dokumen wajib
README.md, PROJECT_STATUS.md, NEXT_TASK.md, GAME_DESIGN.md, LORE_DATABASE.md, TECHNICAL_GUIDE.md.

## Baseline game yang disepakati
- Adventure Story RPG, bukan PvP-first.
- Visual 2.5D HD pixel art.
- Eksplorasi top-down 3/4; battle side-view 2.5D.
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
- File game untuk deployment berada di public/.
- wrangler.jsonc menerbitkan ./public sebagai static assets.
- Cloudflare Workers Builds: Build command kosong; Deploy command npx wrangler deploy.
- Worker publik melalui workers.dev; proyek undangan pernikahan lama harus tetap terpisah.
- Workers, D1, dan R2 ditambahkan hanya bila kebutuhan backend/data/aset sudah jelas.

## Pengujian terkonfirmasi
- Cloudflare deployment berhasil.
- Website terbuka di browser Android.
- Tombol INTERAKSI menampilkan pesan interaksi.
- Kontrol arah sentuh berhasil menggerakkan karakter (konfirmasi pengguna).
- Pengujian PC belum dikonfirmasi.

## Cara bekerja dengan pemilik
Pemilik pemula dalam pemrograman, menggunakan ChatGPT Free dan perangkat Android. Gunakan Bahasa Indonesia sederhana, satu langkah kecil setiap kali. Hindari salin-tempel kode panjang bila GitHub connector dapat mengubah file. Jangan terlalu sering meminta screenshot karena kuota lampiran terbatas; utamakan instruksi dan laporan teks. Minta screenshot hanya bila benar-benar diperlukan untuk mendiagnosis masalah UI/visual. Jelaskan dan verifikasi perubahan. Jangan mengubah desain/lore tanpa persetujuan.

## Status arsip lore
- Arsip Aetherbound_Project_Data_Lengkap.zip diterima dan diaudit; 28 file.
- LORE_DATABASE.md merangkum lore dan konflik yang belum diputuskan.
- Season 3 revisi dan Season 4 final diprioritaskan atas draft lama.
- The Weaver terbaru: Bio-Digital Maintenance Unit / Unit 00 - Nexus Custodian. Deskripsi wanita/alat tenun di Web Novel Bab 9 adalah versi lama yang perlu revisi editorial.
- NFT/marketplace di materi naratif bukan keputusan implementasi game; baseline game tidak menetapkan blockchain/NFT.
- Jangan menyelesaikan konflik lore dengan tebakan.

## Kontinuitas dan kejujuran
Periksa repository terkini sebelum mengedit. Setelah milestone, perbarui PROJECT_STATUS.md, NEXT_TASK.md, CHANGELOG.md, dan handover bila perlu. Jangan mengklaim fitur, pengujian, atau deployment berhasil tanpa verifikasi.
