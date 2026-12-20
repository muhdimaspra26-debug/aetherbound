# AETHERBOUND — AI HANDOVER

Baca dokumen wajib sebelum mengubah kode atau keputusan proyek.

## Identitas
- Nama: Aetherbound
- Jenis: Original Adventure Story RPG
- Status: Prototype 0.2 berhasil digunakan pada Android. Kode prototype 0.3 dengan pelacak objektif uji sudah dikirim ke main; deployment/pengujian 0.3 menunggu verifikasi.
- Repository: muhdimaspra26-debug/aetherbound
- Branch: main

## Dokumen wajib
README.md, PROJECT_STATUS.md, NEXT_TASK.md, GAME_DESIGN.md, LORE_DATABASE.md, TECHNICAL_GUIDE.md.

## Baseline game
- Adventure Story RPG, bukan PvP-first.
- Visual 2.5D HD pixel art; eksplorasi top-down 3/4; battle side-view 2.5D.
- Combat hybrid real-time (AI/perilaku otomatis + perintah taktis/manual).
- Party aktif 3 karakter; roster aliansi maksimal 15 termasuk Kaelen.
- Rekrut sekutu melalui NPC, cerita, side quest, recruitment quest, syarat, dan pilihan; tidak ada gacha karakter.
- Gacha equipment; equipment juga dari drop, crafting, quest, boss, dan aktivitas lain.
- Kaelen adaptif dan kompatibel dengan banyak equipment, bukan terbaik mutlak di semua hal.
- Konten rencana: NPC, quest, kota, dungeon, boss, markas, rekrutan, job/spesialisasi.
- Leaderboard global direncanakan; PvP langsung bukan prioritas awal.

## Teknologi dan deployment
- Browser Android dan PC; Phaser 3 + JavaScript + HTML5.
- File game di public/; wrangler.jsonc menerbitkan ./public sebagai static assets.
- Cloudflare Workers Builds: Build command kosong; Deploy command npx wrangler deploy.
- Worker publik melalui workers.dev; jangan mengubah proyek undangan pernikahan lama.

## Pengujian terkonfirmasi
- Website 0.1 terbuka pada Android; kontrol sentuh dan interaksi penanda berhasil.
- Pengguna mengonfirmasi NPC, dialog multi-halaman, dan terminal 0.2 berhasil digunakan.
- Pengujian PC belum dikonfirmasi.
- Kode 0.3 menambahkan tracker objektif untuk tiga objek uji; deployment/runtime belum diverifikasi.

## Cara bekerja dengan pemilik
Pemilik pemula dalam pemrograman, menggunakan ChatGPT Free dan Android. Gunakan Bahasa Indonesia sederhana, instruksi kecil, dan lakukan perubahan langsung melalui GitHub bila memungkinkan. Jangan terlalu sering meminta screenshot karena kuota lampiran terbatas; utamakan laporan teks. Screenshot hanya bila perlu mendiagnosis masalah visual/UI. Jangan mengubah desain/lore tanpa persetujuan.

## Status arsip lore
- Arsip Aetherbound_Project_Data_Lengkap.zip diterima dan diaudit; 28 file.
- LORE_DATABASE.md merangkum lore dan konflik yang belum diputuskan.
- Season 3 revisi dan Season 4 final diprioritaskan atas draft lama.
- The Weaver terbaru: Bio-Digital Maintenance Unit / Unit 00 - Nexus Custodian; deskripsi wanita/alat tenun di Web Novel Bab 9 adalah versi lama.
- NFT/marketplace dalam materi naratif bukan keputusan implementasi game; baseline tidak menetapkan blockchain/NFT.
- Jangan menyelesaikan konflik lore dengan tebakan.

## Kontinuitas
Periksa repository sebelum mengubah kode. Setelah milestone, perbarui PROJECT_STATUS.md, NEXT_TASK.md, CHANGELOG.md, dan handover. Jangan mengklaim fitur, tes, atau deployment berhasil tanpa verifikasi.
