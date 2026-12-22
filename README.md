# Tigalapan Learning Center (prototype LMS)

Vanilla HTML, CSS, dan JavaScript. Tanpa build, tanpa dependensi. Buka `index.html` di peramban.

## Akun demo
| Peran | NIK | Password |
|---|---|---|
| Store Staff | 2024101 | demo123 |
| Store Leader (SH/ASH) | 2022201 | demo123 |
| Commercial Leader | 2021301 | demo123 |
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

## Data karyawan, Data Master, dan target materi
- **Posisi** diketik bebas oleh admin. **Level Posisi** (Store Staff, Store Leader (SH/ASH), Commercial Leader, Office Staff) tetap menjadi dasar materi wajib.
- **Departemen/Divisi** dan **Penempatan** dipilih dari dropdown yang daftarnya dikelola di menu admin **Data Master** (tambah, ubah nama, hapus). Mengubah nama ikut memperbarui data karyawan. Data yang masih dipakai karyawan tidak bisa dihapus.
- **Tanggal Bergabung** wajib diisi; **Lama Bekerja** dihitung otomatis (tabel karyawan, profil, monitoring, laporan).
- Materi dapat ditargetkan per **Level Posisi** dan per **Departemen** (tanpa centang departemen = semua departemen). Daftar awal ada di `T.DIVISI` dan `T.LOKASI` pada `js/data.js`.

## Login karyawan baru
Data prototype tersimpan di `localStorage` peramban masing-masing. Karyawan yang ditambahkan admin hanya bisa login di peramban/perangkat yang sama dan hilang bila data situs dihapus. Untuk dipakai bersama banyak orang, aplikasi perlu database server dan autentikasi yang aman.

## Level Posisi
Level Posisi (Store Staff, Store Leader (SH/ASH), Commercial Leader, Office Staff, Supervisor, Manager) kini dikelola di menu **Data Master** (tambah, ubah nama, hapus). Materi yang berlaku untuk semua level otomatis mencakup Supervisor dan Manager; materi khusus toko tidak. Atur target materi lewat Manajemen Materi.

## Menyambungkan ke Supabase (agar semua karyawan bisa login dari perangkat mana pun)

Tanpa langkah ini aplikasi berjalan sebagai prototype: data hanya tersimpan di peramban masing-masing.

1. **Buat project** di https://supabase.com (gratis) > New project. Simpan database password-nya.
2. **Jalankan SQL**: menu *SQL Editor* > *New query* > tempel seluruh isi `supabase/setup.sql` > *Run*. (Aman dijalankan ulang.)
3. **Buat admin pertama**: di SQL Editor jalankan (ganti isinya, password minimal 8 karakter):
   ```sql
   select tlc_create_first_admin('NIK_ADMIN', 'Nama Admin', 'PASSWORD_ADMIN');
   ```
4. **Salin kunci**: *Project Settings > API*. Ambil **Project URL** dan kunci **anon / publishable**. Jangan memakai `service_role`.
5. **Isi `js/config.js`**:
   ```js
   T.CONFIG = { supabaseUrl: 'https://xxxx.supabase.co', supabaseAnonKey: 'kunci-anon-publik' };
   ```
6. **Deploy ulang** ke Netlify/Vercel/GitHub Pages.
7. **Login sebagai admin** satu kali. Materi dan kuis awal otomatis dimuat ke database. Setelah itu tambah karyawan lewat *Manajemen Karyawan*; karyawan bisa langsung login dari perangkat mana pun.

Keamanan yang sudah ada: tabel tertutup (kunci publik tidak bisa membaca tabel langsung), password di-hash bcrypt, login terkunci 10 menit setelah 5 kali salah, karyawan hanya bisa menyimpan progres miliknya sendiri, sesi berlaku 7 hari.

Batasan yang perlu diketahui:
- Kunci jawaban kuis ikut terkirim ke peramban karyawan (penilaian dilakukan di peramban). Cukup untuk pelatihan internal, belum untuk ujian bernilai tinggi.
- Bila dua admin mengedit materi/kuis bersamaan, simpanan terakhir yang berlaku.
- Admin melihat progres terbaru setelah memuat ulang halaman.
- Pengunci video tetap berjalan di peramban sehingga bisa dilewati oleh orang yang paham teknis.
- Cadangkan data secara berkala (Supabase > Database > Backups, atau ekspor tabel `tlc_*`).

## Gambar di materi
Di isi submateri (Manajemen Materi > Edit > Submateri) tulis satu baris:
`!img images/nama-file.jpg | Keterangan gambar`
Gambar bisa berupa berkas di folder `images/` (unggah ke GitHub bersama situs) atau alamat `https://...` yang berakhiran jpg/png/gif/webp/svg. Gunakan nama berkas tanpa spasi dan ukuran di bawah 1 MB. Berkas di folder `images/` ikut tampil untuk semua karyawan; gambar dari alamat lain butuh internet.

## Pemeriksa koneksi
Buka `/diagnosa.html` di situs untuk memeriksa apakah `js/config.js` terisi dan Supabase terhubung (bisa juga mencoba NIK dan password).

## Catatan pengunci video (diperbarui)
- Posisi tontonan terdepan hanya boleh maju sebesar waktu nyata yang berlalu. Bila video dipercepat (lewat menu, ekstensi peramban, atau cara lain), bagian yang "tersalip" ditolak dan video dikembalikan ke 1x.
- Pemutar YouTube memakai kontrol sendiri (Putar/Jeda, Mundur 10 detik, Layar penuh) dan menyembunyikan kontrol bawaan YouTube yang memuat menu kecepatan.
- Pengunci tetap berjalan di peramban, jadi tidak 100% kebal terhadap orang yang paham teknis. Untuk kewajiban ketat, kombinasikan dengan kuis dan pengawasan.
