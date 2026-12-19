# AETHERBOUND — AI HANDOVER

Dokumen ini adalah titik awal untuk AI atau sesi ChatGPT berikutnya. Baca dokumen ini sebelum mengubah kode atau keputusan proyek.

## 1. Identitas Proyek
- Nama: Aetherbound
- Jenis: Original Adventure Story RPG
- Status: Tahap fondasi proyek; implementasi game belum dimulai.
- Repository: `muhdimaspra26-debug/aetherbound`
- Branch utama: `main`

## 2. Visi Game yang Sudah Disepakati
- Genre: Adventure Story RPG, bukan game yang berfokus pada PvP.
- Visual: 2.5D HD pixel art.
- Eksplorasi: kamera top-down 3/4.
- Pertarungan: kamera side-view 2.5D.
- Sistem combat: hybrid real-time, menggabungkan perilaku otomatis/AI dan perintah taktis/manual.
- Party aktif saat battle: 3 karakter.
- Roster aliansi: maksimum 15 karakter, termasuk protagonis Kaelen dan hingga 14 sekutu yang dapat direkrut.
- Rekrut karakter melalui interaksi NPC, cerita, side quest, recruitment quest, syarat, dan keputusan pemain. Tidak ada gacha karakter.
- Gacha digunakan untuk equipment/perlengkapan; equipment juga dapat diperoleh dari drop, crafting, quest, boss, dan aktivitas lain.
- Kaelen adalah karakter serba bisa dengan kompatibilitas equipment luas, tetapi bukan yang terbaik dalam semua hal.
- Fitur dunia yang direncanakan: NPC, quest, kota, dungeon, eksplorasi, boss, final boss, markas/headquarters, karakter rekrutan, dan sistem job/spesialisasi.
- Inspirasi desain: elemen recruitment dan headquarters dari Suikoden Tierkreis, eksplorasi/koleksi ala Pokémon, serta cerita JRPG klasik. Aetherbound harus tetap menjadi IP orisinal dan tidak menyalin karakter, cerita, aset, atau dunia milik pihak lain.
- Leaderboard global direncanakan untuk progres petualangan, penyelesaian boss/waktu/skor, jumlah rekrutan, koleksi equipment, dan tantangan mingguan.
- PvP langsung tidak termasuk prioritas awal. Pertimbangkan server PvP hanya jika minat pemain nantinya mendukungnya.

## 3. Arah Teknologi
- Target awal: browser Android dan PC.
- Arah implementasi: Phaser 3 + JavaScript + HTML5.
- Hosting/deployment: Cloudflare Pages.
- Backend yang dapat dipertimbangkan saat diperlukan: Cloudflare Workers, D1, dan R2.
- Mulai dari prototype kecil yang dapat dimainkan. Jangan mencoba membangun seluruh RPG berskala besar sekaligus.

## 4. Cara Bekerja dengan Pemilik Proyek
Pemilik proyek adalah pemula dalam pemrograman dan menggunakan ChatGPT Free serta perangkat Android. Karena itu:
- Gunakan Bahasa Indonesia yang sederhana.
- Berikan instruksi satu langkah atau satu tugas kecil pada satu waktu.
- Jangan menganggap pemilik memahami istilah teknis.
- Jangan meminta pemilik menyalin banyak kode secara manual jika perubahan dapat dilakukan dengan koneksi GitHub yang tersedia.
- Jelaskan file apa yang dibuat/diubah dan tujuan perubahan.
- Jangan mengubah keputusan desain utama tanpa persetujuan.
- Jangan menghapus atau merusak pekerjaan yang sudah berjalan.
- Uji atau verifikasi hasil sebelum menyatakan fitur selesai.
- Jangan mengarang isi lore, karakter, atau sejarah dunia yang belum dikonfirmasi.

## 5. Aturan Kontinuitas
Sebelum mulai bekerja:
1. Baca `README.md`.
2. Baca `PROJECT_STATUS.md`.
3. Baca `NEXT_TASK.md`.
4. Baca dokumen desain/teknis yang relevan.
5. Periksa kondisi repository terkini sebelum mengedit file.

Setelah setiap milestone:
1. Perbarui `PROJECT_STATUS.md`.
2. Perbarui `NEXT_TASK.md`.
3. Tambahkan catatan ke `CHANGELOG.md`.
4. Perbarui dokumen ini jika keputusan atau status penting berubah.
5. Buat backup ZIP pada milestone besar, bukan setiap perubahan kecil.

## 6. Lore dan Materi Asli
Ada rujukan proyek ZIP lama bernama `Aetherbound_Project_Data_Lengkap.zip` dari percakapan sebelumnya. Isi ZIP tersebut belum diverifikasi dalam sesi ini. Jangan mengarang atau menetapkan lore sebagai canon sebelum file sumber ditemukan dan dibaca. Jika file tersebut tersedia di Library/unggahan, cari dan periksa sebelum menyusun `LORE_DATABASE.md`.

## 7. Status Saat Dokumen Ini Dibuat
- Repository GitHub private sudah terhubung dan dapat diakses melalui konektor GitHub ChatGPT.
- `README.md` sudah ada dan berhasil dibaca.
- Dokumen fondasi proyek sedang ditambahkan.
- Belum ada implementasi game yang diverifikasi.
- Langkah berikutnya: tinjau dokumentasi fondasi, lalu siapkan struktur awal Phaser 3 dan prototype paling kecil.

## 8. Prinsip Kejujuran Teknis
Jangan mengklaim deployment, pengujian, fitur, atau akses eksternal berhasil kecuali hasilnya benar-benar telah diperiksa. Bedakan antara rencana, pekerjaan yang sedang berlangsung, dan pekerjaan yang sudah diverifikasi.
