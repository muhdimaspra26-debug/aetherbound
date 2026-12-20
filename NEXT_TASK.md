# NEXT TASK — AETHERBOUND

## Milestone terakhir
GitHub Actions run #91 berhasil penuh: Node smoke tests, instalasi Chromium, dan Playwright E2E. Smoke tests run #92–#94 juga sudah lulus; E2E untuk perubahan environment dan touchscreen masih berjalan saat dokumen ini diperbarui.

Perubahan terbaru:
- Menambahkan detail lantai industri modular non-canon pada environment kit: panel, jalur kabel, marka keselamatan, dan baut dekoratif.
- Menambahkan regression assertions untuk layer detail lantai.
- Memperbaiki pemeriksaan CSS agar mendeteksi literal escaped-newline tanpa salah membaca newline normal.
- Mengubah tes kontrol mobile agar menggunakan simulasi touchscreen Chromium melalui CDP, bukan mouse event.

## Tugas berikutnya
1. Verifikasi hasil akhir run #92–#94; periksa log aktual jika ada kegagalan.
2. Audit tampilan desktop dan viewport mobile Chromium setelah perubahan environment.
3. Lanjutkan kit visual eksplorasi non-canon: material sheet, modular props, dan aturan skala; jangan mengganti placeholder dengan aset final tanpa arahan produksi yang jelas.
4. Siapkan pipeline aset audio berlisensi. Jangan menambahkan musik/ambience final sebelum arahan produksi disetujui.
5. Rencanakan validasi Android fisik hanya bila benar-benar diperlukan; jangan menyamakan viewport mobile Chromium dengan perangkat Android.

## Batas canon
Arena, NPC, terminal, beacon, dialog, tugas uji, serta detail environment yang ditambahkan saat ini adalah placeholder teknis. Jangan menetapkan lokasi playable canon atau membuat dialog cerita baru sebelum sumber lore yang relevan dipastikan.

## Batas validasi
Smoke tests memeriksa struktur, sintaks, dan logika helper. Playwright menguji browser Chromium desktop/viewport emulasi dan simulasi touchscreen di CI, bukan Android fisik. Jangan klaim runtime perangkat berhasil hanya dari tes statis atau CI.

## Aturan
Kerjakan langsung melalui GitHub bila memungkinkan. Minimalkan permintaan screenshot dan tindakan manual. Laporkan pekerjaan dan batas pengujiannya secara jujur.
