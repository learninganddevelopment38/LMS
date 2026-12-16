# Tigalapan Learning Center (prototype LMS)

Vanilla HTML, CSS, dan JavaScript. Tanpa build, tanpa dependensi. Buka `index.html` di peramban.

## Akun demo
| Peran | NIK | Password |
|---|---|---|
| Staff Toko | 2024101 | demo123 |
| Store Leader | 2022201 | demo123 |
| Assistant Store Head | 2021301 | demo123 |
| Admin HRD/L&D | 2020001 | admin123 |

Tombol "Reset data demo" di halaman login mengembalikan semua data ke kondisi awal.

## Struktur
- `index.html` : kerangka halaman dan urutan pemuatan skrip
- `css/style.css` : seluruh gaya (token warna di `:root`)
- `js/data.js` : data dummy (karyawan, 19 materi, soal kuis, progres, pengumuman)
- `js/store.js` : lapisan data berbasis localStorage (login, progres, kuis, statistik). Ganti file ini dengan pemanggilan API saat memakai backend.
- `js/video-guard.js` : pemutar video terkunci (MP4/WebM dan YouTube)
- `videos/` : tempat berkas video (berisi `demo-video.mp4`, video contoh)
- `js/ui.js` : ikon, renderer markdown ringan, modal, toast, ekspor CSV/XLS
- `js/pages-employee.js` : login, dashboard, katalog, materi, kuis, riwayat, profil
- `js/pages-admin.js` : dashboard admin, manajemen karyawan/materi/kuis, monitoring, laporan
- `js/app.js` : router berbasis hash, kerangka aplikasi, penjagaan hak akses

## Catatan penting
- Ini prototype. Password disimpan apa adanya di localStorage dan hak akses hanya dijaga di sisi peramban. Untuk produksi gunakan database, hash password, sesi aman, dan otorisasi di server.
- Isi materi bertanda "Draf" hanyalah kerangka umum. Informasi resmi (profil perusahaan, detail produk Tigalapankaos/MAMU/MYNO, SOP, standar pelayanan) perlu dilengkapi tim L&D lewat Manajemen Materi.
- Nilai minimum lulus default 80, dapat diubah di Manajemen Kuis (umum maupun per materi).
- Format isi materi: `## Judul`, `- poin`, `1. langkah`, tabel `| a | b |`, `> catatan`, `!flow A > B > C`, `**tebal**`.
- Font memakai Plus Jakarta Sans dari Google Fonts. Tanpa internet, tampilan memakai font sistem.

## Video pembelajaran terkunci
Isi kolom "Video Pembelajaran" pada Manajemen Materi (edit materi). Dua jenis sumber didukung:
- Tautan YouTube, mis. `https://www.youtube.com/watch?v=...`
- Berkas video `.mp4` / `.webm` / `.ogg`, berupa URL lengkap atau path relatif seperti `videos/nama-file.mp4` (letakkan berkasnya di folder `videos/`)

Aturan bagi karyawan:
- Video tidak bisa dipercepat (selalu 1x).
- Boleh dimundurkan, tetapi tidak bisa melompat ke bagian yang belum ditonton.
- Posisi terakhir tersimpan dan dilanjutkan saat video dibuka lagi.
- "Tandai Selesai" dan kuis baru terbuka setelah video ditonton sampai akhir.
- Mengganti video pada materi mengharuskan karyawan menonton ulang. Materi yang sudah lulus tetap berstatus selesai.
- Admin dapat melihat status video per karyawan di Monitoring dan, bila ada kendala teknis, menandai video selesai.

Contoh bawaan: materi "Teknik Komunikasi dan Smiling Voice" memakai `videos/demo-video.mp4` (placeholder).

Catatan: pembatasan berjalan di peramban sehingga masih bisa dilewati pengguna yang paham teknis. Untuk penegakan yang kuat, catat dan validasi progres tontonan di server. Pemutar YouTube membutuhkan koneksi internet dan sebaiknya dibuka lewat http(s), bukan langsung dari berkas (file://).
