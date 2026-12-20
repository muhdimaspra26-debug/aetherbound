# NEXT TASK — AETHERBOUND

## Milestone terakhir
GitHub Actions runs #91–#107 berhasil penuh. Runs #108–#109 telah melewati smoke tests dan instalasi Chromium, E2E masih berjalan; #110–#111 sedang memvalidasi perubahan material registry.

Perubahan terbaru:
- Menambahkan detail lantai industri modular non-canon pada environment kit: panel, jalur kabel, marka keselamatan, dan baut dekoratif.
- Menambahkan regression assertions untuk layer detail lantai.
- Memperjelas material props reruntuhan dengan bayangan, bevel, seam/plate, dan rivet; collision tetap memakai koordinat obstacle yang sama.
- Memperbaiki pemeriksaan CSS agar mendeteksi literal escaped-newline tanpa salah membaca newline normal.
- Mengubah tes kontrol mobile agar menggunakan simulasi touchscreen Chromium melalui CDP, bukan mouse event.
- Memoles responsive layout DOM, safe-area inset, fokus keyboard, dan ukuran kontrol pada layar kecil.
- Menambah E2E untuk memeriksa overflow horizontal serta ukuran target sentuh pada viewport 390px dan 320px.
- Memoles skin UI prototype: palet teal/metal/gold, topbar, panel audio, tombol berlapis, dan dukungan prefers-reduced-motion.
- Memusatkan empat variasi material rubble placeholder dalam registry immutable; pemilihan style deterministik dan tidak mengubah collision.
- Mencatat panduan skala placeholder sementara (grid 48 unit) tanpa mengunci ukuran aset final.

## Tugas berikutnya
1. Verifikasi penyelesaian runs #108–#111 dan periksa hasil browser E2E.
2. Audit visual runtime desktop dan viewport mobile Chromium; cek keterbacaan props dan UI pada ukuran sempit.
3. Lanjutkan kit visual eksplorasi non-canon: material sheet, modular props, dan aturan skala; jangan mengganti placeholder dengan aset final tanpa arahan produksi yang jelas.
3. Siapkan pipeline aset audio berlisensi. Jangan menambahkan musik/ambience final sebelum arahan produksi disetujui.
4. Rencanakan validasi Android fisik hanya bila benar-benar diperlukan; jangan menyamakan viewport mobile Chromium dengan perangkat Android.

## Batas canon
Arena, NPC, terminal, beacon, dialog, tugas uji, serta detail environment yang ditambahkan saat ini adalah placeholder teknis. Jangan menetapkan lokasi playable canon atau membuat dialog cerita baru sebelum sumber lore yang relevan dipastikan.

## Batas validasi
Smoke tests memeriksa struktur, sintaks, dan logika helper. Playwright menguji browser Chromium desktop/viewport emulasi dan simulasi touchscreen di CI, bukan Android fisik. Jangan klaim runtime perangkat berhasil hanya dari tes statis atau CI.

## Aturan
Kerjakan langsung melalui GitHub bila memungkinkan. Minimalkan permintaan screenshot dan tindakan manual. Laporkan pekerjaan dan batas pengujiannya secara jujur.
