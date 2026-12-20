# VISUAL & AUDIO PRODUCTION PLAN — AETHERBOUND

Status: rencana produksi awal; bukan penetapan lore atau canon baru.
Basis: GAME_DESIGN_BASELINE.md dan LORE_DATABASE.md. Jika nama/path dokumen baseline berbeda, isi rencana ini tetap mengikuti keputusan desain yang sudah tercatat.

## 1. Tujuan

Mengarahkan transisi dari placeholder teknis menuju identitas visual dan audio Aetherbound secara bertahap, tanpa menunggu seluruh sistem RPG selesai. Aset awal harus dapat dipakai ulang dan tidak mengunci desain cerita yang masih terbuka.

## 2. Kunci visual yang sudah disepakati

- Gaya: 2.5D HD pixel art.
- Eksplorasi: kamera top-down 3/4.
- Battle: side-view 2.5D.
- Arah estetika: Hard Sci-Fi, Industrial-Punk, Scavenger-Punk.
- Motif dunia: mesin, kabel, reaktor, energi Aether, gravitasi, infrastruktur rusak, material hasil salvage.
- Identitas visual harus orisinal; hindari meniru langsung karakter, UI, siluet, atau aset IP lain.

## 3. Batas canon untuk tahap pertama

- Arena yang saat ini memakai label teknis "SHARD OUTSKIRTS", NPC Uji, Terminal Uji, dan Penanda Sinyal adalah placeholder prototipe, bukan lokasi, karakter, atau dialog canon.
- Lokasi canon yang tersedia di database termasuk Obsidian Point, Frost-7, Spire of Threads, Sub-Level 99, The Bastion, The Origin Shard, dan The Nexus. Pemilihan lokasi playable pertama belum dikunci.
- Jangan menciptakan dialog cerita, faksi lokal, sejarah lokasi, misi, atau desain karakter baru sebagai canon tanpa persetujuan.
- Desain Kaelen harus menunggu penggunaan profil karakter dan referensi visual sumber; jangan menganggap bentuk placeholder saat ini sebagai desain final.

## 4A. Skala visual sementara untuk prototype

Panduan ini hanya menjaga konsistensi placeholder teknis; bukan ukuran final sprite atau keputusan art direction produksi.

- Grid referensi saat ini: 48 unit logis per tile.
- Placeholder pemain: badan sekitar 22×30 unit; titik kaki menjadi acuan depth, dengan offset render yang saat ini dikonfigurasi terpisah.
- Placeholder NPC: badan sekitar 23×27 unit; kepala dan bayangan adalah layer visual terpisah.
- Props reruntuhan uji: variasi sekitar 22–36 unit lebar dan 14–26 unit tinggi; ukuran collision tetap berasal dari data obstacle, bukan dari dekorasi visual.
- Objek interaktif memakai ukuran dan titik depth sendiri; jangan menyimpulkan skala final karakter dari beacon/terminal uji.
- Ketika sprite final dibuat, pivot/foot anchor, frame bounds, collision footprint, dan visual bounds harus didokumentasikan secara terpisah.
- Validasi layar kecil harus mencakup keterbacaan teks dalam canvas, bukan hanya apakah kontrol DOM muat di viewport.

## 4. Urutan produksi visual

### V0 — Art direction dan kit dasar
1. Palette/material sheet: logam aus, panel industri, kabel, kaca teknis, batu/reruntuhan, cahaya Aether. Prototype kini memiliki palet material terpusat untuk empat variasi rubble non-canon; ini belum menjadi material sheet final.
2. Tile/ground kit eksplorasi: lantai industri, sambungan panel, retakan, debris, tepi platform.
3. Modular environment props: pipa, kabel, peti salvage, panel kontrol, lampu peringatan, penanda energi. Variasi rubble saat ini mengambil style dari material registry terpusat dan deterministik.
4. UI skin awal: panel dialog, tracker objektif, prompt interaksi, tombol mobile.
5. Silhouette/scale guide agar karakter, NPC, props, dan tile konsisten.

### V1 — Character and motion
1. Character scale guide untuk eksplorasi top-down 3/4.
2. Kaelen: idle, walk 4 arah atau directional set yang sesuai rig/sprite layout, interact.
3. NPC placeholder generik untuk pengujian; tidak diberi nama atau latar canon.
4. Animasi environment ringan: lampu berkedip, uap, partikel debu, pulse Aether.

### V2 — Battle presentation
Dikerjakan setelah eksplorasi dan kontrol karakter stabil:
1. Side-view staging guide.
2. Silhouette dan ukuran party 3 karakter.
3. Impact, hit flash, projectile, shield, dan effect readability tests.
4. Efek Core tidak boleh mengunci angka damage atau balancing yang belum ditentukan.

## 5. Urutan produksi audio

### A0 — Audio foundation
- Audio harus opsional dan memiliki kontrol volume/mute.
- Jangan memutar audio sebelum interaksi pengguna pertama jika browser memblokir autoplay.
- Pisahkan bus master, music, ambience, dan SFX.
- Sediakan fallback senyap jika file gagal dimuat; audio tidak boleh menghentikan permainan.

### A1 — First exploration sound set
- UI: confirm, cancel/close, objective update.
- Interaction: terminal tap, beacon activation, generic object interaction.
- Movement: langkah kaki generik yang dapat dipetakan ke material nanti.
- Ambience: low industrial room tone, distant machinery, subtle electrical texture.
- Semua bunyi pada tahap ini adalah placeholder produksi, bukan representasi kejadian canon tertentu.

### A2 — Character and combat sound
- Character movement/effort dan hit reactions.
- Weapon/equipment classes setelah desain equipment disepakati.
- Core activation, resonance, shield, impact, dan failure cues.
- Musik battle setelah tempo, durasi encounter, dan struktur combat lebih stabil.

## 6. Prinsip implementasi dan lisensi

- Prioritaskan aset original yang dibuat khusus untuk Aetherbound atau aset dengan lisensi yang terdokumentasi.
- Simpan sumber, pembuat, lisensi, dan atribusi setiap aset pihak ketiga.
- Gunakan nama file konsisten dan folder terpisah untuk source, exported assets, dan audio.
- Hindari memasukkan aset besar yang belum dipakai ke bundle awal.
- Gunakan format web yang efisien dan uji fallback pada browser Android.
- Jangan memakai musik, efek suara, font, atau gambar tanpa hak penggunaan yang jelas.

## 7. Kriteria siap mengganti placeholder

- Aset sesuai art direction dan terbaca pada ukuran layar ponsel.
- Kontras objek interaktif, karakter, collision, dan latar cukup jelas.
- Sprite pivot, ukuran tile, skala, dan depth sorting terdokumentasi.
- Animasi tidak mengganggu kontrol atau keterbacaan.
- Audio punya volume seimbang, tidak clipping, dapat dimatikan, dan tidak menghalangi gameplay.
- Aset tidak mengubah lore atau mengasumsikan keputusan desain yang belum disetujui.

## 8. Langkah implementasi terdekat

1. Stabilkan movement/interactions dan tambahkan uji regresi.
2. Tetapkan skala tile, ukuran sprite, dan aturan depth untuk eksplorasi. Skala placeholder 48 unit/tile sudah dicatat sementara; ukuran final menunggu art direction.
3. Buat satu environment kit kecil untuk area uji non-canon, tanpa memutuskan lokasi cerita.
4. Integrasikan UI skin dan props terlebih dahulu; karakter final menyusul setelah sumber visual canon diaudit.
5. Tambahkan audio manager dan beberapa SFX/ambience placeholder setelah event interaksi stabil.

Dokumen ini adalah rencana produksi. Belum ada aset final, musik, atau sound effect yang diklaim telah dibuat.
