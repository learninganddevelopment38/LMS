/* ==========================================================================
   Tigalapan Learning Center - Data awal (dummy)
   Semua data di file ini hanya contoh untuk prototype. Konten bertanda
   "draft" adalah kerangka umum yang harus dilengkapi tim L&D dengan materi
   resmi perusahaan melalui menu Manajemen Materi.
   ========================================================================== */
(function (T) {
  'use strict';

  /* ---------- Konstanta ---------- */
  T.CATEGORIES = [
    { id: 'fundamental', name: 'Fundamental Training', icon: 'flag', colors: ['#FFA45C', '#F26A14'] },
    { id: 'service', name: 'Service Excellence', icon: 'heart', colors: ['#FFB65C', '#F28A12'] },
    { id: 'product', name: 'Product Knowledge', icon: 'package', colors: ['#FF9A6B', '#E4551C'] },
    { id: 'operational', name: 'Operational Training', icon: 'clipboard', colors: ['#F7AC6B', '#C95A12'] }
  ];
  T.DEMO_VIDEO = 'videos/demo-video.mp4'; // video contoh (placeholder), ganti dengan video resmi
  T.JABATAN = ['Store Staff', 'Store Leader (SH/ASH)', 'Commercial Leader', 'Office Staff', 'Supervisor', 'Manager']; // Level Posisi awal (dikelola admin lewat Data Master)
  T.JABATAN_BASE = ['Store Staff', 'Store Leader (SH/ASH)', 'Commercial Leader', 'Office Staff']; // level pada versi data sebelumnya
  T.ADMIN_LEVEL = 'Staff HRD/L&D'; // level khusus akun admin, tidak ikut daftar master
  T.JABATAN_ALL = T.JABATAN.concat([T.ADMIN_LEVEL]);
  T.LEVELS = ['Level 1 - Dasar', 'Level 2 - Menengah', 'Level 3 - Lanjutan'];
  // Daftar awal Departemen/Divisi dan Penempatan. Setelah aplikasi berjalan, daftar ini dikelola admin lewat menu "Data Master".
  T.DIVISI = ['Finance, Acc & Tax', 'HRGA', 'Sales & Marketing', 'Supply Chain Management', 'Produksi', 'Commercial', 'Sublime & Digital Printing', 'Management Support', 'Business Development'];
  T.LOKASI = ['Office', 'Konveksi MKS', 'Distribution Center', 'Tigalapankaos BTP', 'Tigalapankaos Palu', 'Tigalapankaos Polman', 'Tigalapankaos Bone', 'Tigalapankaos Toraja', 'MAMU TMT', 'MAMU BTP', 'MAMU Gowa', 'MAMU Palopo', 'MAMU Manado', 'MAMU Samarinda', 'MAMU Kendari', 'Konveksi Bandung'];

  const ALL = T.JABATAN.slice();
  const STORE = ['Store Staff', 'Store Leader (SH/ASH)', 'Commercial Leader'];

  /* ---------- Helper pembuat data ---------- */
  const Q = (q, o, a) => ({ q: q, o: o, a: a });
  const sec = (title, body) => ({ title: title, body: body });

  function shiftQ(q, k) { // memutar posisi opsi agar kunci jawaban bervariasi
    const n = q.o.length;
    return { q: q.q, o: q.o.map((_, i) => q.o[(i - k + n) % n]), a: (q.a + k) % n };
  }

  /* ---------- Materi produk (kerangka umum per merek) ---------- */
  function productCourse(brand, id, order, addedDays, rot) {
    const body1 = `## Mengenal ${brand}
Pada submateri ini Anda mempelajari cara mengenal sebuah produk secara sistematis, agar dapat menjelaskannya dengan percaya diri kepada customer.

> Informasi resmi tentang ${brand} (kategori, varian, bahan, ukuran, perawatan, dan harga) diisi oleh tim L&D dari sumber resmi perusahaan.

## Hal yang perlu Anda ketahui tentang setiap produk
- Nama dan kategori produk
- Kegunaan dan situasi pemakaian
- Varian (warna, ukuran, model) yang tersedia
- Bahan dan cara perawatan
- Harga dan ketentuan yang berlaku`;
    const body2 = `## Fitur, Keunggulan, dan Manfaat (FAB)
Customer membeli karena manfaat, bukan sekadar daftar fitur. Gunakan pola **FAB**: *Feature, Advantage, Benefit*.

| Unsur | Pertanyaan yang dijawab |
|---|---|
| Feature (fitur) | Apa ciri atau spesifikasi produknya? |
| Advantage (keunggulan) | Apa kelebihannya dibanding pilihan lain? |
| Benefit (manfaat) | Apa untungnya bagi customer? |

!flow Fitur > Keunggulan > Manfaat untuk customer`;
    const body3 = `## Lembar Ringkasan ${brand} (Draf)
Tim L&D melengkapi tabel berikut dengan informasi resmi.

| Aspek | Keterangan |
|---|---|
| Kategori dan varian | (diisi tim L&D) |
| Bahan dan perawatan | (diisi tim L&D) |
| Keunggulan utama | (diisi tim L&D) |
| Pertanyaan yang sering diajukan customer | (diisi tim L&D) |

## Tips sebelum merekomendasikan produk
- Tanyakan kebutuhan dan preferensi customer terlebih dahulu.
- Pastikan informasi yang disampaikan benar. Informasi yang keliru menurunkan kepercayaan customer.
- Jika belum yakin, cek ke sumber resmi atau tanyakan kepada Store Leader (SH/ASH).`;
    const qs = [
      Q('Singkatan FAB pada penjelasan produk adalah...', ['Feature, Advantage, Benefit', 'Fast, Accurate, Better', 'Friendly, Active, Brave', 'Form, Account, Bill'], 0),
      Q('Menjelaskan manfaat (benefit) produk berarti...', ['Hanya membaca label produk', 'Menyebutkan apa untungnya bagi customer', 'Menyebut harga saja', 'Membandingkan dengan toko lain'], 1),
      Q('Sebelum merekomendasikan produk, langkah yang tepat adalah...', ['Langsung menawarkan semua produk', 'Menebak ukuran customer', 'Bertanya kebutuhan dan preferensi customer', 'Menunggu customer pergi'], 2),
      Q(`Informasi resmi detail ${brand} dilengkapi oleh...`, ['Customer', 'Pemasok luar', 'Media sosial', 'Tim L&D dari sumber resmi perusahaan'], 3),
      Q('Informasi produk yang keliru dapat...', ['Meningkatkan kepercayaan', 'Tidak berpengaruh', 'Menurunkan kepercayaan customer', 'Selalu menambah penjualan'], 2)
    ].map(q => shiftQ(q, rot));
    return {
      id: id, cat: 'product', title: 'Pengenalan Produk ' + brand,
      desc: `Kerangka mengenal dan menjelaskan ${brand} kepada customer dengan pola Fitur-Keunggulan-Manfaat.`,
      dur: 30, roles: STORE.slice(), wajib: STORE.slice(), order: order, addedDays: addedDays, draft: true,
      sections: [sec('Mengenal ' + brand, body1), sec('Menjelaskan Produk dengan FAB', body2), sec('Ringkasan dan Tips Rekomendasi', body3)],
      questions: qs
    };
  }

  /* ---------- Daftar materi ---------- */
  const COURSES = [
    /* ===== A. Fundamental Training ===== */
    {
      id: 'f1', cat: 'fundamental', title: 'Budaya Perusahaan Tigalapan Indonesia',
      desc: 'Memahami budaya kerja dan semboyan Be Different, Be Better, Grow Together dalam keseharian.',
      dur: 25, roles: ALL, wajib: ALL, order: 10, addedDays: 60, draft: true,
      sections: [
        sec('Mengapa Budaya Itu Penting', `## Budaya sebagai cara kerja bersama
Budaya perusahaan adalah kebiasaan, nilai, dan cara berpikir yang membuat seluruh tim bergerak ke arah yang sama. Budaya terlihat dari perilaku sehari-hari, bukan hanya dari tulisan di dinding.

> Semboyan pembelajaran kita: **Be Different, Be Better, Grow Together**.

## Makna semboyan dalam keseharian
| Semboyan | Contoh penerapan |
|---|---|
| Be Different | Memberi pelayanan dan ide yang bernilai lebih bagi customer |
| Be Better | Memperbaiki diri dan cara kerja sedikit demi sedikit setiap hari |
| Grow Together | Saling membantu agar rekan kerja dan perusahaan tumbuh bersama |`),
        sec('Budaya dalam Perilaku Sehari-hari', `## Contoh perilaku yang mencerminkan budaya kerja yang baik
- Datang tepat waktu dan siap bekerja.
- Menyapa customer dan rekan kerja dengan ramah.
- Jujur dalam bekerja, termasuk saat membuat kesalahan.
- Mau bertanya dan mau belajar hal baru.
- Membantu rekan yang membutuhkan bantuan.

## Hal yang perlu dihindari
- Menunda pekerjaan atau melempar tanggung jawab.
- Berbicara negatif tentang rekan kerja di depan customer.
- Enggan menerima masukan.`),
        sec('Menerapkan Budaya di Tempat Kerja', `## Empat langkah sederhana
!flow Pahami nilai > Contohkan > Saling mengingatkan > Evaluasi bersama

Mulailah dari diri sendiri. Satu kebiasaan baik yang dilakukan secara konsisten lebih berdampak daripada banyak janji yang tidak dijalankan.

> Langkah pertama menerapkan budaya adalah **memahami nilai-nilainya**.`)
      ],
      questions: [
        Q('Apa tagline Tigalapan Learning Center?', ['Work Hard, Play Hard', 'Be Different, Be Better, Grow Together', 'Learn Fast, Sell More', 'Serve First, Grow Later'], 1),
        Q('Budaya perusahaan paling nyata terlihat dari...', ['Poster di dinding', 'Seragam kerja saja', 'Jumlah rapat', 'Perilaku kerja sehari-hari'], 3),
        Q('Makna "Grow Together" dalam keseharian adalah...', ['Bersaing dengan rekan kerja', 'Menunggu arahan atasan', 'Tumbuh bersama rekan kerja dan perusahaan', 'Bekerja sendiri-sendiri'], 2),
        Q('Langkah pertama menerapkan budaya di tempat kerja adalah...', ['Memahami nilai-nilainya', 'Menegur rekan kerja', 'Menunggu evaluasi', 'Mengabaikannya'], 0),
        Q('Contoh perilaku yang mencerminkan budaya kerja yang baik adalah...', ['Menunda pekerjaan', 'Enggan menerima masukan', 'Melempar tanggung jawab', 'Datang tepat waktu dan siap bekerja'], 3)
      ]
    },
    {
      id: 'f2', cat: 'fundamental', title: 'Pengenalan Perusahaan',
      desc: 'Mengenal Tigalapan Indonesia, struktur organisasi, jabatan, dan alur komunikasi kerja.',
      dur: 20, roles: ALL, wajib: ALL, order: 20, addedDays: 58, draft: true,
      sections: [
        sec('Mengenal Tigalapan Indonesia', `## Tentang perusahaan
Tigalapan Indonesia adalah tempat Anda bekerja dan bertumbuh. Memahami perusahaan membantu Anda menjelaskan peran Anda dengan percaya diri.

> Informasi resmi tentang sejarah, visi, misi, dan profil perusahaan dilengkapi oleh tim L&D.

## Topik yang dipelajari
| Topik | Keterangan |
|---|---|
| Profil perusahaan | (diisi tim L&D) |
| Visi dan misi | (diisi tim L&D) |
| Produk | Tigalapankaos, MAMU, dan MYNO (dipelajari pada kategori Product Knowledge) |
| Struktur organisasi | Dijelaskan pada submateri berikutnya |`),
        sec('Struktur Organisasi dan Jabatan', `## Gambaran umum peran
| Jabatan | Gambaran peran (umum) |
|---|---|
| Store Staff | Melayani customer, menjaga display dan kebersihan toko |
| Store Leader (SH/ASH) | Memimpin tim di toko dan memastikan pelayanan berjalan baik |
| Commercial Leader | Membantu pengelolaan toko dan pengembangan tim |
| Office Staff | Mendukung operasional perusahaan dari kantor |

Uraian tugas resmi setiap jabatan dibahas lebih lanjut pada materi **SOP dan Job Description**.`),
        sec('Alur Komunikasi Kerja', `## Kepada siapa Anda bertanya?
!flow Rekan kerja > Store Leader (SH/ASH) > Commercial Leader > HRD/L&D

- Pertanyaan pekerjaan sehari-hari: tanyakan ke atasan langsung atau Store Leader (SH/ASH).
- Kendala akun atau pembelajaran: hubungi tim HRD/L&D.
- Jangan menebak jawaban. Bertanya adalah bagian dari bekerja dengan benar.`)
      ],
      questions: [
        Q('Informasi resmi profil, visi, dan misi perusahaan dilengkapi oleh...', ['Customer', 'Tim L&D', 'Pemasok', 'Media sosial'], 1),
        Q('Jika memiliki pertanyaan tentang pekerjaan, langkah pertama yang tepat adalah...', ['Bertanya ke atasan langsung atau Store Leader (SH/ASH)', 'Membiarkannya', 'Bertanya ke customer', 'Menebak sendiri'], 0),
        Q('Yang termasuk topik pengenalan perusahaan adalah...', ['Resep masakan', 'Teknik menjahit', 'Struktur organisasi dan jabatan', 'Jadwal transportasi'], 2),
        Q('Produk Tigalapankaos, MAMU, dan MYNO dipelajari pada kategori...', ['Service Excellence', 'K3', 'Product Knowledge', 'Fundamental Training'], 2),
        Q('Kendala akun atau pembelajaran sebaiknya dilaporkan ke...', ['Customer', 'Pemasok', 'Rekan toko lain', 'Tim HRD/L&D'], 3)
      ]
    },
    {
      id: 'f3', cat: 'fundamental', title: 'Mindset dan Attitude dalam Bekerja',
      desc: 'Membangun pola pikir bertumbuh, sikap positif, dan kemampuan mengelola emosi di tempat kerja.',
      dur: 25, roles: ALL, wajib: ALL, order: 30, addedDays: 55, draft: false,
      sections: [
        sec('Growth Mindset', `## Dua cara memandang kemampuan
| Fixed mindset | Growth mindset |
|---|---|
| "Saya memang tidak bisa." | "Saya belum bisa, tapi saya akan belajar." |
| Kesalahan dianggap memalukan | Kesalahan dianggap kesempatan belajar |
| Menghindari tantangan | Menerima tantangan sebagai latihan |
| Tersinggung oleh kritik | Terbuka pada masukan |

Orang dengan **growth mindset** memandang kesalahan sebagai **kesempatan belajar**.`),
        sec('Attitude Positif di Tempat Kerja', `## Sikap yang diharapkan
- **Tanggung jawab**: menyelesaikan tugas sampai tuntas.
- **Inisiatif**: mengambil tindakan positif tanpa menunggu diminta.
- **Antusias**: bekerja dengan semangat dan wajah ramah.
- **Sopan**: menghargai rekan kerja dan customer.
- **Terbuka**: menerima masukan dan mencatat perbaikan.

> Saat menerima masukan dari atasan, dengarkan sampai selesai lalu catat hal yang akan diperbaiki.`),
        sec('Mengelola Emosi dan Tekanan Kerja', `## Saat emosi meningkat
!flow Tarik napas > Kenali emosi > Pilih respons > Selesaikan masalah

Jangan membalas saat emosi memuncak. Jeda singkat membantu Anda memilih respons yang tenang dan profesional. Jika perlu, minta bantuan Store Leader (SH/ASH).`)
      ],
      questions: [
        Q('Orang dengan growth mindset memandang kesalahan sebagai...', ['Tanda tidak berbakat', 'Kesempatan belajar', 'Hal yang harus disembunyikan', 'Kesalahan orang lain'], 1),
        Q('Ungkapan yang mencerminkan growth mindset adalah...', ['Saya memang tidak bisa', 'Itu bukan tugas saya', 'Saya belum bisa, tapi saya akan belajar', 'Biarkan orang lain saja'], 2),
        Q('Saat menerima masukan dari atasan, sikap yang tepat adalah...', ['Membantah segera', 'Diam lalu mengabaikan', 'Menyalahkan rekan', 'Terbuka dan mencatat perbaikan'], 3),
        Q('Langkah pertama saat emosi meningkat menurut materi adalah...', ['Menarik napas dan mengenali emosi', 'Membalas langsung', 'Meninggalkan pekerjaan', 'Menyalahkan customer'], 0),
        Q('Inisiatif dalam bekerja berarti...', ['Menunggu perintah', 'Mengambil tindakan positif tanpa menunggu diminta', 'Menghindari tugas baru', 'Bekerja hanya jika diawasi'], 1)
      ]
    },
    {
      id: 'f4', cat: 'fundamental', title: 'Disiplin dan Tanggung Jawab',
      desc: 'Prinsip disiplin waktu, tanggung jawab pribadi, dan pembinaan dalam bekerja.',
      dur: 20, roles: ALL, wajib: ALL, order: 40, addedDays: 52, draft: false,
      sections: [
        sec('Disiplin Waktu dan Aturan', `## Apa itu disiplin kerja?
Disiplin kerja berarti **menaati jadwal dan aturan yang berlaku**, baik saat diawasi maupun tidak.

- Hadir sesuai jadwal shift dan siap bekerja.
- Berhalangan hadir? Beri kabar ke atasan **sedini mungkin**.
- Gunakan waktu kerja untuk hal yang berkaitan dengan pekerjaan.
- Ikuti prosedur dan arahan yang berlaku.`),
        sec('Tanggung Jawab Pribadi dan Tim', `## Siapa bertanggung jawab atas apa?
| Hal | Penanggung jawab |
|---|---|
| Hasil kerja pribadi | Diri sendiri |
| Kelancaran tim | Seluruh anggota tim, dipimpin Store Leader (SH/ASH) |
| Keputusan di luar kewenangan | Atasan yang berwenang |

Jika terjadi kesalahan, **laporkan dan bantu memperbaikinya**. Menyembunyikan kesalahan membuat masalah semakin besar.`),
        sec('Pembinaan dan Perbaikan', `## Tujuan pembinaan
!flow Pengingat > Pembinaan > Evaluasi > Perbaikan

Pembinaan bertujuan **membantu memperbaiki kinerja dan perilaku**, bukan mempermalukan. Pelanggaran ditangani sesuai peraturan perusahaan yang berlaku.`)
      ],
      questions: [
        Q('Disiplin kerja berarti...', ['Bekerja hanya saat diawasi', 'Menaati jadwal dan aturan yang berlaku', 'Datang kapan saja', 'Mengikuti aturan yang disukai saja'], 1),
        Q('Tanggung jawab saat terjadi kesalahan adalah...', ['Menyembunyikannya', 'Menyalahkan rekan', 'Melaporkan dan membantu memperbaiki', 'Menunggu sampai ketahuan'], 2),
        Q('Jika berhalangan hadir, sebaiknya...', ['Memberi kabar ke atasan sedini mungkin', 'Tidak memberi kabar', 'Menitip pesan ke customer', 'Datang terlambat tanpa kabar'], 0),
        Q('Pembinaan karyawan bertujuan untuk...', ['Mempermalukan karyawan', 'Menghukum tanpa dialog', 'Mengurangi libur', 'Membantu memperbaiki kinerja dan perilaku'], 3),
        Q('Penanggung jawab hasil kerja pribadi adalah...', ['Rekan kerja', 'Customer', 'Diri sendiri', 'Pemasok'], 2)
      ]
    },

    /* ===== B. Service Excellence ===== */
    {
      id: 's1', cat: 'service', title: 'Konsep Dasar Service Excellence',
      desc: 'Memahami arti pelayanan prima, unsur utamanya, dan alur pelayanan dasar kepada customer.',
      dur: 30, roles: STORE, wajib: STORE, order: 10, addedDays: 45, draft: false,
      sections: [
        sec('Apa itu Service Excellence', `## Pelayanan yang melampaui harapan
**Service excellence** adalah pelayanan yang berusaha memenuhi bahkan **melampaui harapan customer**. Customer yang merasa dihargai cenderung kembali dan merekomendasikan toko kepada orang lain.

| Harapan customer | Pengalaman yang kita berikan |
|---|---|
| Disapa dengan ramah | Disapa dengan senyum dan nama jika memungkinkan |
| Dibantu menemukan produk | Dibantu sesuai kebutuhan, bukan sekadar menunjuk rak |
| Transaksi lancar | Transaksi cepat, benar, dan ditutup dengan ucapan terima kasih |`),
        sec('Unsur Utama Pelayanan', `## Empat unsur
- **Sikap**: ramah, sopan, dan tulus membantu.
- **Perhatian**: cepat tanggap terhadap kebutuhan customer.
- **Pengetahuan**: menguasai produk dan prosedur toko.
- **Tindak lanjut**: memastikan kebutuhan customer benar-benar terselesaikan.

> Mengabaikan keluhan customer **bukan** bagian dari service excellence.`),
        sec('Alur Pelayanan Dasar', `## Lima langkah
!flow Sapa > Pahami kebutuhan > Bantu dan rekomendasikan > Selesaikan transaksi > Ucapkan terima kasih

Pahami kebutuhan dengan **bertanya dan mendengarkan aktif**, bukan menebak atau langsung menawarkan produk termahal.`)
      ],
      questions: [
        Q('Service excellence adalah pelayanan yang...', ['Sekadar memenuhi aturan', 'Berusaha memenuhi bahkan melampaui harapan customer', 'Hanya mengutamakan kecepatan', 'Hanya mengutamakan harga murah'], 1),
        Q('Langkah pertama alur pelayanan dasar adalah...', ['Menutup transaksi', 'Menawarkan diskon', 'Menyapa customer', 'Menunggu customer bertanya'], 2),
        Q('Yang BUKAN bagian dari service excellence adalah...', ['Sikap ramah', 'Pengetahuan produk', 'Tindak lanjut', 'Mengabaikan keluhan'], 3),
        Q('Memahami kebutuhan customer dilakukan dengan...', ['Bertanya dan mendengarkan aktif', 'Menebak-nebak', 'Langsung menawarkan produk termahal', 'Menunggu customer pergi'], 0),
        Q('Penutup pelayanan yang baik adalah...', ['Diam saja', 'Mengucapkan terima kasih', 'Menghindari tatapan', 'Menutup toko'], 1)
      ]
    },
    {
      id: 's2', cat: 'service', title: 'Budaya Pelayanan',
      desc: 'Membangun kebiasaan pelayanan yang konsisten melalui 3S: Senyum, Sapa, Salam.',
      dur: 20, roles: STORE, wajib: STORE, order: 20, addedDays: 43, draft: false,
      sections: [
        sec('Pelayanan sebagai Kebiasaan', `## Budaya terbentuk dari kebiasaan
Budaya pelayanan terbentuk dari **kebiasaan baik yang dilakukan bersama secara konsisten**, bukan dari satu kali pelatihan atau poster.

Setiap anggota tim ikut membentuk pengalaman customer, mulai dari yang menyapa di pintu sampai yang melayani di kasir.`),
        sec('Perilaku 3S', `## Senyum, Sapa, Salam
| 3S | Contoh |
|---|---|
| Senyum | Tersenyum tulus saat customer masuk dan saat melayani |
| Sapa | Menyapa lebih dulu dengan kalimat yang sopan |
| Salam | Mengucapkan salam atau terima kasih saat customer pergi |

Senyum yang tulus menunjukkan **keramahan dan kesiapan membantu**.`),
        sec('Konsisten di Setiap Situasi', `## Ramai maupun sepi
Pelayanan harus **konsisten dalam kondisi ramai maupun sepi**, bukan hanya saat diawasi.

Saat toko ramai dan Anda sedang sibuk, tetap **sapa customer baru dan beri tahu bahwa Anda akan segera membantu**. Customer yang diperhatikan akan lebih sabar menunggu.`)
      ],
      questions: [
        Q('Singkatan 3S dalam budaya pelayanan adalah...', ['Senyum, Sapa, Salam', 'Siap, Sigap, Santai', 'Sabar, Santun, Singkat', 'Stok, Stand, Setoran'], 0),
        Q('Pelayanan yang baik harus dilakukan...', ['Hanya saat toko ramai', 'Konsisten dalam kondisi ramai maupun sepi', 'Hanya pada customer tertentu', 'Hanya saat diawasi'], 1),
        Q('Saat toko ramai dan Anda sibuk, sikap yang tepat terhadap customer baru adalah...', ['Mengabaikan sampai selesai', 'Meminta customer kembali besok', 'Tetap menyapa dan memberi tahu akan segera dibantu', 'Pura-pura tidak melihat'], 2),
        Q('Budaya pelayanan terbentuk dari...', ['Satu kali pelatihan saja', 'Poster dan spanduk', 'Keputusan satu orang', 'Kebiasaan baik yang dilakukan bersama secara konsisten'], 3),
        Q('Senyum yang tulus menunjukkan...', ['Rasa lelah', 'Ketidakpedulian', 'Keramahan dan kesiapan membantu', 'Ketergesaan'], 2)
      ]
    },
    {
      id: 's3', cat: 'service', title: 'Effective Communication',
      desc: 'Unsur komunikasi, mendengarkan aktif, serta bahasa tubuh yang mendukung pelayanan.',
      dur: 30, roles: ALL, wajib: ['Store Staff', 'Store Leader (SH/ASH)', 'Commercial Leader'], order: 30, addedDays: 40, draft: false,
      sections: [
        sec('Unsur Komunikasi', `## Empat unsur komunikasi
| Unsur | Penjelasan |
|---|---|
| Pengirim | Orang yang menyampaikan pesan |
| Pesan | Isi informasi yang ingin disampaikan |
| Penerima | Orang yang menerima pesan |
| Umpan balik (feedback) | Tanggapan yang memastikan pesan dipahami |

Komunikasi dianggap berhasil jika pesan **dipahami**, bukan hanya diucapkan.`),
        sec('Mendengarkan Aktif', `## Cara mendengarkan aktif
- Fokus pada lawan bicara dan **tidak memotong** pembicaraan.
- Gunakan anggukan atau kata singkat untuk menunjukkan perhatian.
- **Ulangi inti pesan dan minta konfirmasi** agar tidak salah paham.
- Ajukan pertanyaan terbuka bila perlu penjelasan lebih lanjut.

> Menatap ponsel saat customer berbicara memberi kesan tidak peduli.`),
        sec('Bahasa Tubuh dan Pesan yang Efektif', `## Bahasa tubuh ikut berbicara
- Kontak mata yang ramah dan posisi tubuh terbuka.
- Hindari melipat tangan di dada atau membelakangi customer.
- Nada suara tenang dan tidak bernada tinggi.

## Pesan yang efektif
Pesan yang efektif **jelas, singkat, dan sopan**. Hindari kalimat berbelit dan istilah yang tidak dipahami customer.`)
      ],
      questions: [
        Q('Unsur komunikasi yang memastikan pesan dipahami adalah...', ['Warna seragam', 'Harga produk', 'Umpan balik (feedback)', 'Jam kerja'], 2),
        Q('Mendengarkan aktif berarti...', ['Memotong pembicaraan', 'Fokus, tidak memotong, dan mengonfirmasi pemahaman', 'Sambil memainkan ponsel', 'Menjawab sebelum lawan bicara selesai'], 1),
        Q('Cara memastikan pesan dipahami adalah...', ['Berbicara lebih cepat', 'Mengabaikan reaksi lawan bicara', 'Mengakhiri percakapan', 'Mengulang inti pesan dan meminta konfirmasi'], 3),
        Q('Bahasa tubuh yang baik saat melayani adalah...', ['Melipat tangan di dada', 'Kontak mata ramah dan posisi tubuh terbuka', 'Menatap ponsel', 'Membelakangi customer'], 1),
        Q('Pesan yang efektif sebaiknya...', ['Jelas, singkat, dan sopan', 'Panjang dan berbelit', 'Penuh istilah asing', 'Disampaikan dengan nada tinggi'], 0)
      ]
    },
    {
      id: 's4', cat: 'service', title: 'Problem Solving',
      desc: 'Langkah sistematis mengenali masalah, mencari akar penyebab, dan memilih solusi di toko.',
      dur: 35, roles: STORE, wajib: ['Store Leader (SH/ASH)', 'Commercial Leader'], order: 40, addedDays: 36, draft: false,
      sections: [
        sec('Langkah Problem Solving', `## Alur dasar
!flow Kenali masalah > Cari penyebab > Susun opsi solusi > Pilih dan jalankan > Evaluasi hasil

Fokus utama problem solving adalah **menemukan penyebab dan solusi**, bukan mencari siapa yang salah.`),
        sec('Mencari Akar Masalah', `## Teknik 5 Why
Tanyakan "mengapa" berulang kali sampai menemukan penyebab utama.

| Pertanyaan | Jawaban (contoh) |
|---|---|
| Mengapa customer menunggu lama di kasir? | Antrean panjang |
| Mengapa antrean panjang? | Hanya satu kasir yang bertugas |
| Mengapa hanya satu kasir? | Jadwal tugas belum mengatur kasir cadangan |

Solusinya adalah memperbaiki pengaturan tugas, bukan sekadar meminta kasir bekerja lebih cepat.`),
        sec('Mengambil Keputusan di Toko', `## Kapan perlu eskalasi?
Eskalasikan ke Store Leader (SH/ASH) apabila masalah **di luar kewenangan** Anda atau **berisiko besar** bagi customer, keselamatan, atau keuangan toko.

- Jelaskan masalah secara singkat dan faktual.
- Sampaikan apa yang sudah Anda lakukan.
- Ikuti arahan dan catat hasilnya.`)
      ],
      questions: [
        Q('Langkah pertama problem solving adalah...', ['Memilih solusi', 'Mengenali dan mendefinisikan masalah', 'Mengevaluasi hasil', 'Menyalahkan pihak lain'], 1),
        Q('Teknik bertanya "mengapa" berulang untuk mencari akar masalah disebut...', ['5 Why', '3S', 'FAB', 'SOP'], 0),
        Q('Kapan masalah perlu dieskalasi ke Store Leader (SH/ASH)?', ['Setiap customer menyapa', 'Tidak pernah', 'Saat masalah di luar kewenangan atau berisiko besar', 'Saat toko sepi'], 2),
        Q('Langkah terakhir dalam alur problem solving adalah...', ['Mengenali masalah', 'Mencari penyebab', 'Menyusun opsi solusi', 'Mengevaluasi hasil'], 3),
        Q('Fokus utama problem solving adalah...', ['Mencari siapa yang salah', 'Menemukan penyebab dan solusi', 'Menghindari masalah', 'Menunda keputusan'], 1)
      ]
    },
    {
      id: 's5', cat: 'service', title: 'Handling Customer Complaint',
      desc: 'Menangani keluhan customer dengan empati, klarifikasi, solusi, dan tindak lanjut.',
      dur: 35, roles: STORE, wajib: STORE, order: 50, addedDays: 5, draft: false,
      sections: [
        sec('Keluhan sebagai Masukan', `## Mengapa keluhan itu berharga
Keluhan customer adalah **masukan untuk perbaikan layanan**. Customer yang mau menyampaikan keluhan masih memberi kesempatan kepada kita untuk memperbaiki.

Hal yang perlu dihindari: membela diri, memotong pembicaraan, atau menyalahkan rekan kerja di depan customer.`),
        sec('Langkah Menangani Keluhan', `## Lima langkah
!flow Dengarkan > Empati dan minta maaf > Klarifikasi > Tawarkan solusi > Tindak lanjut

1. **Dengarkan** dengan tenang tanpa memotong.
2. **Empati dan minta maaf** atas ketidaknyamanan yang dialami.
3. **Klarifikasi** fakta agar masalah dipahami dengan benar.
4. **Tawarkan solusi** yang sesuai kewenangan.
5. **Tindak lanjut** memastikan customer puas dengan penyelesaian.

Jika keluhan di luar kewenangan, **eskalasikan ke Store Leader (SH/ASH) dan informasikan kepada customer** langkah selanjutnya.`),
        sec('Kalimat yang Disarankan', `## Pilihan kata
| Hindari | Gunakan |
|---|---|
| "Itu bukan salah kami." | "Mohon maaf atas ketidaknyamanannya, saya bantu cek." |
| "Anda salah paham." | "Boleh saya pastikan kembali kendalanya?" |
| "Silakan tunggu saja." | "Saya proses sekarang, mohon waktu sebentar." |`)
      ],
      questions: [
        Q('Langkah pertama saat customer menyampaikan keluhan adalah...', ['Membela diri', 'Mendengarkan dengan tenang tanpa memotong', 'Menyuruh customer pergi', 'Menyalahkan rekan kerja'], 1),
        Q('Ungkapan empati yang tepat adalah...', ['Mohon maaf atas ketidaknyamanannya, saya bantu cek', 'Itu bukan salah kami', 'Anda yang salah paham', 'Silakan tunggu saja'], 0),
        Q('Setelah mendengarkan dan meminta maaf, langkah berikutnya adalah...', ['Menutup percakapan', 'Mengabaikan keluhan', 'Mengklarifikasi masalah lalu menawarkan solusi', 'Meminta customer pulang'], 2),
        Q('Jika keluhan di luar kewenangan, sebaiknya...', ['Menjanjikan hal yang tidak pasti', 'Menghindari customer', 'Menunggu customer menyerah', 'Mengeskalasi ke Store Leader (SH/ASH) dan menginformasikan customer'], 3),
        Q('Keluhan customer sebaiknya dipandang sebagai...', ['Gangguan', 'Masukan untuk perbaikan layanan', 'Serangan pribadi', 'Hal yang diabaikan'], 1)
      ]
    },
    {
      id: 's6', cat: 'service', title: 'Teknik Komunikasi dan Smiling Voice', video: T.DEMO_VIDEO,
      desc: 'Menyampaikan kesan ramah melalui suara, intonasi, dan pilihan kata di telepon maupun pesan.',
      dur: 25, roles: ALL, wajib: ['Store Leader (SH/ASH)', 'Commercial Leader'], order: 60, addedDays: 28, draft: false,
      sections: [
        sec('Apa itu Smiling Voice', `## Suara yang terdengar tersenyum
**Smiling voice** adalah suara yang terdengar ramah seolah-olah pembicaranya tersenyum. Customer tidak melihat wajah Anda saat berbicara di telepon, sehingga suara menjadi kesan pertama.

Tips sederhana: **tersenyumlah saat berbicara**. Senyum mengubah nada suara secara alami.`),
        sec('Teknik Suara dan Pilihan Kata', `## Unsur suara
| Unsur | Panduan |
|---|---|
| Intonasi | Naik turun secara wajar, tidak datar |
| Tempo | Sedang dan jelas, tidak terlalu cepat |
| Volume | Cukup terdengar tanpa berteriak |
| Pilihan kata | Sopan dan mudah dipahami |

Hindari **memotong pembicaraan**, berbicara sambil makan, atau menghela napas panjang di telepon.`),
        sec('Salam Pembuka dan Penutup', `## Contoh salam pembuka
"Selamat siang, dengan (nama), ada yang bisa saya bantu?"

## Contoh penutup
"Terima kasih telah menghubungi kami. Selamat beraktivitas."

!flow Salam pembuka > Dengarkan kebutuhan > Bantu > Ulang kesimpulan > Salam penutup`)
      ],
      questions: [
        Q('Smiling voice adalah...', ['Suara yang terdengar ramah seolah tersenyum', 'Suara keras', 'Suara datar', 'Suara berbisik'], 0),
        Q('Tempo bicara yang baik di telepon adalah...', ['Sangat cepat', 'Sedang dan jelas', 'Sangat lambat dan datar', 'Tidak beraturan'], 1),
        Q('Salam pembuka yang baik adalah...', ['Halo?', 'Siapa ini?', 'Selamat siang, dengan (nama), ada yang bisa saya bantu?', 'Ya, apa?'], 2),
        Q('Agar suara terdengar ramah, sebaiknya...', ['Menghela napas panjang', 'Berbicara sambil mengunyah', 'Mengabaikan intonasi', 'Tersenyum saat berbicara'], 3),
        Q('Hal yang perlu dihindari saat berbicara di telepon adalah...', ['Mengucapkan terima kasih', 'Memotong pembicaraan', 'Menggunakan kata sopan', 'Berbicara dengan jelas'], 1)
      ]
    },

    /* ===== C. Product Knowledge ===== */
    productCourse('Tigalapankaos', 'p1', 10, 30, 0),
    productCourse('MAMU', 'p2', 20, 29, 1),
    productCourse('MYNO', 'p3', 30, 27, 2),
    {
      id: 'p4', cat: 'product', title: 'Karakteristik dan Keunggulan Produk',
      desc: 'Membedakan fitur, keunggulan, dan manfaat, serta menjawab pertanyaan customer secara jujur.',
      dur: 30, roles: STORE, wajib: STORE, order: 40, addedDays: 14, draft: true,
      sections: [
        sec('Fitur, Keunggulan, dan Manfaat', `## Membedakan tiga hal
| Istilah | Arti | Contoh pernyataan |
|---|---|---|
| Fitur | Ciri atau spesifikasi produk | "Produk ini tersedia dalam beberapa ukuran." |
| Keunggulan | Kelebihan dibanding pilihan lain | "Pilihan ukuran lebih lengkap." |
| Manfaat | Untung bagi customer | "Anda mudah menemukan ukuran yang nyaman." |

> Detail karakteristik setiap produk diisi tim L&D dari sumber resmi.`),
        sec('Membandingkan dengan Jujur', `## Prinsip membandingkan
- Sampaikan kelebihan produk kami berdasarkan **fakta**.
- **Jangan menjelekkan** merek atau toko lain.
- Jangan membuat janji yang tidak dapat dipastikan.
- Arahkan pilihan sesuai kebutuhan customer, bukan sekadar yang paling mahal.`),
        sec('Menjawab Pertanyaan Customer', `## Jika belum tahu jawabannya
!flow Akui belum tahu > Cek sumber resmi atau tanya Store Leader (SH/ASH) > Kembali dengan jawaban

Lebih baik berkata "Saya cek dulu agar informasinya tepat" daripada memberikan jawaban yang keliru.`)
      ],
      questions: [
        Q('Fitur (feature) produk adalah...', ['Ciri atau spesifikasi produk', 'Keuntungan toko', 'Jam buka toko', 'Harga diskon'], 0),
        Q('Manfaat (benefit) menjawab pertanyaan...', ['Apa spesifikasinya?', 'Apa untungnya bagi customer?', 'Berapa stok gudang?', 'Siapa pemasoknya?'], 1),
        Q('Saat membandingkan dengan merek lain, sikap yang benar adalah...', ['Menjelekkan merek lain', 'Membuat janji berlebihan', 'Menyampaikan fakta tanpa menjelekkan pihak lain', 'Menghindari semua pertanyaan'], 2),
        Q('Jika belum tahu jawaban pertanyaan customer, sebaiknya...', ['Menebak jawaban', 'Mengarang informasi', 'Mengabaikan pertanyaan', 'Mengecek sumber resmi atau bertanya ke Store Leader (SH/ASH)'], 3),
        Q('Merekomendasikan produk yang tepat berarti...', ['Menawarkan yang paling mahal', 'Menyesuaikan dengan kebutuhan customer', 'Menawarkan yang paling lama di stok', 'Mengikuti selera pribadi'], 1)
      ]
    },

    /* ===== D. Operational Training ===== */
    {
      id: 'o1', cat: 'operational', title: 'SOP dan Job Description',
      desc: 'Memahami fungsi SOP, uraian tugas jabatan, dan cara menggunakannya dalam pekerjaan sehari-hari.',
      dur: 30, roles: ALL, wajib: ALL, order: 10, addedDays: 50, draft: true,
      sections: [
        sec('Apa itu SOP', `## Standar Operasional Prosedur
**SOP** adalah langkah kerja baku yang disepakati agar pekerjaan dilakukan dengan cara yang sama dan benar oleh siapa pun.

Manfaat SOP bagi tim: **pekerjaan lebih konsisten dan kesalahan berkurang**.`),
        sec('Job Description', `## Uraian tugas
**Job description** menjelaskan tugas dan tanggung jawab suatu jabatan, sehingga setiap orang tahu apa yang diharapkan dari perannya.

| Bagian | Isi |
|---|---|
| Tujuan jabatan | (diisi tim L&D) |
| Tugas utama | (diisi tim L&D) |
| Wewenang dan tanggung jawab | (diisi tim L&D) |
| Hubungan kerja | (diisi tim L&D) |`),
        sec('Menggunakan SOP dalam Pekerjaan', `## Kebiasaan yang baik
- **Periksa SOP yang berlaku** sebelum mengerjakan tugas baru.
- Ikuti langkahnya secara berurutan.
- Jika SOP tidak sesuai kondisi lapangan, **laporkan ke atasan untuk ditinjau**. Jangan mengubahnya sendiri.

!flow Baca SOP > Kerjakan sesuai langkah > Laporkan kendala > SOP ditinjau`)
      ],
      questions: [
        Q('SOP adalah singkatan dari...', ['Sistem Order Pelanggan', 'Surat Operasional Pegawai', 'Standar Operasional Prosedur', 'Standar Omzet Penjualan'], 2),
        Q('Job description menjelaskan...', ['Gaji karyawan lain', 'Tugas dan tanggung jawab suatu jabatan', 'Daftar customer', 'Harga produk'], 1),
        Q('Jika SOP tidak sesuai kondisi lapangan, sebaiknya...', ['Mengabaikan SOP', 'Mengubah sendiri', 'Menyembunyikannya', 'Melaporkan ke atasan untuk ditinjau'], 3),
        Q('Manfaat SOP bagi tim adalah...', ['Pekerjaan konsisten dan kesalahan berkurang', 'Menambah jumlah rapat', 'Memperlambat pekerjaan', 'Membatasi komunikasi'], 0),
        Q('Sebelum mengerjakan tugas baru, sebaiknya...', ['Menebak langkahnya', 'Menunggu ditegur', 'Memeriksa SOP yang berlaku', 'Meminta customer membantu'], 2)
      ]
    },
    {
      id: 'o2', cat: 'operational', title: 'Standar Pelayanan Customer',
      desc: 'Standar pelayanan sejak customer datang, dilayani, bertransaksi, hingga pulang.',
      dur: 25, roles: STORE, wajib: STORE, order: 20, addedDays: 33, draft: true,
      sections: [
        sec('Momen Pelayanan', `## Dari datang hingga pulang
!flow Menyambut > Melayani > Transaksi > Mengantar pulang

| Momen | Standar umum |
|---|---|
| Menyambut | Menyapa dengan senyum saat customer masuk |
| Melayani | Mendengarkan kebutuhan dan membantu dengan sopan |
| Transaksi | Cepat, teliti, dan jelas |
| Mengantar pulang | Mengucapkan terima kasih dan mengundang kembali |

> Standar rinci perusahaan dilengkapi tim L&D.`),
        sec('Penampilan dan Kerapian', `## Menjaga kesan profesional
- Berseragam rapi dan bersih sesuai ketentuan.
- Area kerja dan display tertata.
- Gestur sopan: tidak bersandar, tidak bermain ponsel di area pelayanan.`),
        sec('Menjaga Standar Setiap Hari', `## Cara menjaga konsistensi
- Gunakan daftar periksa pelayanan di awal shift.
- Saling mengingatkan antarrekan dengan sopan.
- Laporkan kendala yang menghambat standar pelayanan kepada Store Leader (SH/ASH).`)
      ],
      questions: [
        Q('Momen pertama dalam alur pelayanan customer adalah...', ['Transaksi', 'Mengantar pulang', 'Menyambut', 'Melayani'], 2),
        Q('Saat customer masuk, standar yang dilakukan adalah...', ['Diam menunggu', 'Menyapa dengan senyum', 'Menghindari kontak mata', 'Bermain ponsel'], 1),
        Q('Hal yang sebaiknya dihindari di area pelayanan adalah...', ['Bermain ponsel', 'Berseragam rapi', 'Menjaga display tertata', 'Menyapa customer'], 0),
        Q('Saat customer pulang, sebaiknya...', ['Mengabaikan', 'Mengucapkan terima kasih dan mengundang kembali', 'Menutup pintu', 'Menyuruh cepat keluar'], 1),
        Q('Kendala yang menghambat standar pelayanan dilaporkan kepada...', ['Customer', 'Pemasok', 'Rekan toko lain', 'Store Leader (SH/ASH)'], 3)
      ]
    },
    {
      id: 'o3', cat: 'operational', title: 'Prosedur Operasional Toko',
      desc: 'Prosedur umum buka toko, operasional harian, dan tutup toko.',
      dur: 40, roles: STORE, wajib: STORE, order: 30, addedDays: 24, draft: true,
      sections: [
        sec('Prosedur Buka Toko', `## Sebelum toko dibuka
- Datang sesuai jadwal shift dan siapkan diri.
- Periksa kebersihan area penjualan dan kasir.
- Rapikan display dan periksa kelengkapan produk.
- Siapkan perangkat kasir sesuai prosedur yang berlaku.

> Prosedur rinci mengikuti SOP resmi yang dilengkapi tim L&D.`),
        sec('Prosedur Selama Operasional', `## Menjaga toko tetap siap
!flow Layani customer > Rapikan display > Periksa stok > Jaga kebersihan

Perhatikan area yang cepat berantakan dan segera rapikan di sela pelayanan, tanpa mengabaikan customer.`),
        sec('Prosedur Tutup Toko', `## Setelah toko tutup
1. Selesaikan transaksi dan rekap sesuai prosedur.
2. Rapikan dan bersihkan area toko.
3. Matikan perangkat dan periksa keamanan.
4. Pastikan pintu dan akses terkunci.

Catat dan laporkan hal yang tidak biasa kepada Store Leader (SH/ASH).`)
      ],
      questions: [
        Q('Langkah awal sebelum toko dibuka adalah...', ['Langsung menerima customer tanpa persiapan', 'Memeriksa kebersihan area dan merapikan display', 'Menutup tirai', 'Menunggu atasan datang'], 1),
        Q('Selama operasional, display yang berantakan sebaiknya...', ['Dibiarkan', 'Dirapikan di sela pelayanan', 'Dirapikan besok', 'Ditutup kain'], 1),
        Q('Hal yang termasuk prosedur tutup toko adalah...', ['Membiarkan perangkat menyala', 'Meninggalkan area berantakan', 'Memastikan pintu dan akses terkunci', 'Mengabaikan rekap'], 2),
        Q('Hal tidak biasa yang ditemukan saat tutup toko sebaiknya...', ['Disembunyikan', 'Dilaporkan kepada Store Leader (SH/ASH)', 'Diabaikan', 'Dibahas dengan customer'], 1),
        Q('Prosedur rinci toko mengikuti...', ['SOP resmi perusahaan', 'Kebiasaan masing-masing', 'Perkiraan pribadi', 'Saran customer'], 0)
      ]
    },
    {
      id: 'o4', cat: 'operational', title: 'Administrasi dan Transaksi',
      desc: 'Prinsip transaksi yang teliti, alur pembayaran, dan pencatatan yang jujur dan tepat waktu.',
      dur: 40, roles: STORE, wajib: STORE, order: 40, addedDays: 9, draft: true,
      sections: [
        sec('Prinsip Transaksi yang Benar', `## Teliti dan transparan
- Konfirmasi barang yang dibeli kepada customer.
- **Sebutkan total** dengan jelas.
- Hitung uang di depan customer dan sebutkan nominalnya.
- Berikan bukti transaksi sesuai prosedur.`),
        sec('Alur Transaksi', `## Dari barang sampai bukti transaksi
!flow Konfirmasi barang > Sebutkan total > Terima pembayaran > Proses dan kembalian > Berikan bukti transaksi

Jika terjadi salah input, hentikan, beri tahu Store Leader (SH/ASH), dan perbaiki sesuai prosedur. Jangan memperbaiki dengan cara sendiri.`),
        sec('Pencatatan dan Pelaporan', `## Prinsip pencatatan
- **Jujur** dan sesuai kejadian sebenarnya.
- **Tepat waktu** sesuai jadwal pelaporan.
- Simpan bukti transaksi dengan rapi.
- Laporkan selisih **segera** kepada atasan.

> Detail format pelaporan mengikuti ketentuan resmi yang dilengkapi tim L&D.`)
      ],
      questions: [
        Q('Saat bertransaksi, Anda sebaiknya...', ['Menyembunyikan total', 'Menyebutkan total dengan jelas', 'Menebak jumlah kembalian', 'Menolak struk'], 1),
        Q('Langkah pertama alur transaksi adalah...', ['Memberikan bukti transaksi', 'Menyebutkan total', 'Mengonfirmasi barang yang dibeli', 'Menerima pembayaran'], 2),
        Q('Jika terjadi salah input, sebaiknya...', ['Memperbaiki sendiri tanpa memberi tahu', 'Memberi tahu Store Leader (SH/ASH) dan memperbaiki sesuai prosedur', 'Mengabaikan', 'Menyalahkan customer'], 1),
        Q('Jika ditemukan selisih, tindakan yang tepat adalah...', ['Menyembunyikannya', 'Menutupi dengan uang pribadi tanpa lapor', 'Membiarkannya', 'Melaporkan segera kepada atasan'], 3),
        Q('Pencatatan yang baik harus...', ['Jujur dan tepat waktu', 'Dikira-kira', 'Dilakukan kapan saja', 'Menunggu diminta'], 0)
      ]
    },
    {
      id: 'o5', cat: 'operational', title: 'K3 (Keselamatan dan Kesehatan Kerja)',
      desc: 'Dasar K3, bahaya umum di toko dan kantor, serta langkah tanggap darurat.',
      dur: 30, roles: ALL, wajib: ALL, order: 50, addedDays: 2, draft: false,
      sections: [
        sec('Dasar K3', `## Apa itu K3?
**K3** adalah Keselamatan dan Kesehatan Kerja. Tujuannya mencegah kecelakaan dan penyakit akibat kerja agar setiap orang pulang dengan selamat.

> Keselamatan adalah tanggung jawab bersama. Laporkan bahaya sebelum ada yang terluka.`),
        sec('Bahaya Umum di Tempat Kerja', `## Kenali dan cegah
| Bahaya | Pencegahan |
|---|---|
| Lantai licin | Segera bersihkan atau beri tanda peringatan |
| Tumpukan barang tinggi | Tata stabil, jangan melebihi batas aman |
| Kabel berserakan | Rapikan dan amankan jalur kabel |
| Mengangkat beban | Tekuk lutut, punggung tegak, beban dekat tubuh |
| Menggunakan tangga | Pastikan stabil dan minta rekan memegang |

Saat mengangkat barang berat: **tekuk lutut, jaga punggung tegak, dan dekatkan beban ke tubuh**.`),
        sec('Tanggap Darurat', `## Jika terjadi kebakaran
!flow Tetap tenang > Beri tahu rekan dan atasan > Gunakan APAR jika aman > Evakuasi

**APAR** adalah Alat Pemadam Api Ringan. Gunakan dengan prinsip: tarik pin, arahkan ke pangkal api, tekan tuas, lalu sapukan.

Hubungi **112**, nomor darurat nasional, bila keadaan membutuhkan bantuan darurat. Keselamatan manusia lebih penting daripada barang.`)
      ],
      questions: [
        Q('K3 adalah singkatan dari...', ['Kerja Tim Terpadu', 'Kebersihan Toko Terjaga', 'Keselamatan dan Kesehatan Kerja', 'Kas Transaksi Tertulis'], 2),
        Q('Cara mengangkat barang berat yang benar adalah...', ['Membungkuk dengan lutut lurus', 'Menekuk lutut, punggung tegak, beban dekat tubuh', 'Mengangkat sambil memutar badan', 'Mengangkat dengan satu tangan'], 1),
        Q('Lantai licin di area kerja sebaiknya...', ['Dibiarkan', 'Dilewati cepat', 'Ditutup kardus saja', 'Segera dibersihkan atau diberi tanda peringatan'], 3),
        Q('APAR adalah singkatan dari...', ['Alat Pemadam Api Ringan', 'Alat Pengaman Rak', 'Alarm Penanda Area Rawan', 'Aturan Pengamanan Ruang'], 0),
        Q('Nomor darurat nasional yang disebut pada materi adalah...', ['000', '777', '112', '911'], 2)
      ]
    }
  ];

  /* ---------- Karyawan contoh ---------- */
  const DEMO_PASSWORD = 'demo123';
  const ADMIN_PASSWORD = 'admin123';
  // jabatan = Level Posisi (dipakai untuk menentukan materi); posisi = nama posisi bebas yang diisi admin
  const U = (nik, name, jabatan, lokasi, level, join, divisi, posisi) => ({
    nik: nik, password: DEMO_PASSWORD, name: name, role: 'karyawan', jabatan: jabatan, posisi: posisi || jabatan,
    divisi: divisi || 'Commercial', lokasi: lokasi, level: level, joinDate: join, active: true
  });
  const L1 = T.LEVELS[0], L2 = T.LEVELS[1], L3 = T.LEVELS[2];
  // Lokasi karyawan contoh dipilih berdasarkan nama agar tidak bergantung pada urutan daftar T.LOKASI
  const pick = name => (T.LOKASI.indexOf(name) !== -1 ? name : T.LOKASI[0]);
  const MKS = pick('MAMU TMT'), SBY = pick('Tigalapankaos Palu'), BDG = pick('MAMU Palopo'), HO = pick('Office');

  const USERS = [
    { nik: '2020001', password: ADMIN_PASSWORD, name: 'Sari Handayani', role: 'admin', jabatan: 'Staff HRD/L&D', posisi: 'Admin HRD/L&D', divisi: 'HRGA', lokasi: HO, level: L3, joinDate: '2020-02-03', active: true },
    U('2024101', 'Rina Wulandari', 'Store Staff', MKS, L1, '2024-03-04'),
    U('2022201', 'Bima Saputra', 'Store Leader (SH/ASH)', MKS, L2, '2022-08-15'),
    U('2021301', 'Dewi Kartika', 'Commercial Leader', SBY, L3, '2021-05-10'),
    U('2024102', 'Agus Firmansyah', 'Store Staff', SBY, L1, '2024-04-22'),
    U('2024103', 'Lestari Ayu', 'Store Staff', BDG, L1, '2024-06-17'),
    U('2023104', 'Fajar Nugroho', 'Store Staff', MKS, L1, '2023-02-06'),
    U('2023105', 'Maya Anggraini', 'Store Staff', BDG, L1, '2023-09-11'),
    U('2024106', 'Dimas Prakoso', 'Store Staff', SBY, L1, '2024-11-04'),
    U('2025107', 'Citra Pramesti', 'Store Staff', MKS, L1, '2025-02-10'),
    U('2022202', 'Hendra Wijaya', 'Store Leader (SH/ASH)', SBY, L2, '2022-01-24'),
    U('2023203', 'Putri Amelia', 'Store Leader (SH/ASH)', BDG, L2, '2023-07-03'),
    U('2021302', 'Rudi Hartono', 'Commercial Leader', BDG, L3, '2021-10-18'),
    U('2022303', 'Nadia Safitri', 'Commercial Leader', MKS, L3, '2022-04-12'),
    U('2023401', 'Yogi Permana', 'Office Staff', HO, L1, '2023-05-08', 'Finance, Acc & Tax', 'Staff Finance')
  ];

  // Rencana progres dummy: done = materi lulus, reading = sedang dibaca, failed = materi selesai dibaca namun kuis belum lulus
  const PLAN = {
    '2024101': { done: 7, reading: 1, failed: 1 },
    '2022201': { done: 12, reading: 1, failed: 0 },
    '2021301': { done: 17, reading: 1, failed: 0 },
    '2024102': { done: 4, reading: 1, failed: 1 },
    '2024103': { done: 2, reading: 1, failed: 0 },
    '2023104': { done: 9, reading: 0, failed: 1 },
    '2023105': { done: 14, reading: 1, failed: 0 },
    '2024106': { done: 0, reading: 0, failed: 0 },
    '2025107': { done: 1, reading: 1, failed: 0 },
    '2022202': { done: 19, reading: 0, failed: 0 },
    '2023203': { done: 6, reading: 2, failed: 0 },
    '2021302': { done: 11, reading: 1, failed: 1 },
    '2022303': { done: 15, reading: 0, failed: 0 },
    '2023401': { done: 5, reading: 1, failed: 0 }
  };

  const ANNOUNCEMENTS = [
    { id: 'a1', title: 'Selamat datang di Tigalapan Learning Center', body: 'Ini adalah versi prototype. Silakan jelajahi katalog dan mulai belajar dari materi Fundamental Training.', daysAgo: 1 },
    { id: 'a2', title: 'Selesaikan materi wajib sesuai jabatan', body: 'Materi dengan label Wajib perlu diselesaikan lebih dulu. Kuis dinyatakan lulus jika nilai mencapai batas minimum yang berlaku.', daysAgo: 4 },
    { id: 'a3', title: 'Butuh bantuan akun atau materi?', body: 'Hubungi tim HRD/L&D melalui jalur komunikasi internal perusahaan.', daysAgo: 9 }
  ];

  /* ---------- Pembangkit data awal ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  T.buildSeed = function () {
    const DAY = 864e5, now = Date.now();
    const iso = t => new Date(t).toISOString();
    const rand = mulberry32(20261214);
    const catIndex = id => T.CATEGORIES.findIndex(c => c.id === id);

    const courses = [], quizzes = {};
    COURSES.forEach(src => {
      const questions = src.questions.map((q, i) => ({ id: src.id + '-q' + (i + 1), q: q.q, options: q.o.slice(), answer: q.a }));
      quizzes[src.id] = { passScore: null, maxAttempts: 3, questions: questions };
      courses.push({
        id: src.id, cat: src.cat, title: src.title, desc: src.desc, dur: src.dur,
        roles: src.roles.slice(), depts: (src.depts || []).slice(), wajib: src.wajib.slice(), order: src.order,
        addedAt: iso(now - src.addedDays * DAY), draft: !!src.draft, video: src.video || '',
        sections: src.sections.map(s => ({ title: s.title, body: s.body }))
      });
    });

    const users = USERS.map(u => Object.assign({}, u));
    const progress = {}, activity = [];
    const sorted = courses.slice().sort((a, b) => catIndex(a.cat) - catIndex(b.cat) || a.order - b.order);

    users.forEach(u => {
      const plan = PLAN[u.nik];
      if (!plan) return;
      const assigned = sorted.filter(c => c.roles.indexOf(u.jabatan) !== -1 && (!c.depts.length || c.depts.indexOf(u.divisi) !== -1));
      const prog = {};
      const done = Math.min(plan.done, assigned.length);
      const log = (cid, type, t) => activity.push({ nik: u.nik, cid: cid, type: type, at: iso(t) });

      assigned.slice(0, done).forEach((c, j) => {
        const start = now - Math.max(2, 75 - j * 3 - Math.floor(rand() * 2)) * DAY;
        const readAt = start + DAY * 0.6;
        const twoTries = rand() < 0.3;
        const finalScore = rand() < 0.6 ? 100 : 80;
        const history = [];
        let t = readAt + DAY * 0.2;
        if (twoTries) { history.push({ at: iso(t), score: 60 }); t += DAY * 0.3; }
        history.push({ at: iso(t), score: finalScore });
        prog[c.id] = {
          startedAt: iso(start), readSections: c.sections.map((_, i) => i), lastSection: c.sections.length - 1,
          materialDone: true, materialDoneAt: iso(readAt), attempts: history.length,
          bestScore: finalScore, lastScore: finalScore, history: history,
          passed: true, passedAt: iso(t), lastActivityAt: iso(t)
        };
        log(c.id, 'mulai', start);
        log(c.id, 'materi', readAt);
        if (twoTries) log(c.id, 'kuis-gagal', readAt + DAY * 0.2);
        log(c.id, 'kuis-lulus', t);
      });

      let cursor = done;
      for (let r = 0; r < plan.reading && cursor < assigned.length; r++, cursor++) {
        const c = assigned[cursor];
        const start = now - (1 + r * 2 + Math.floor(rand() * 2)) * DAY;
        const readCount = Math.max(1, Math.min(c.sections.length - 1, 1 + Math.floor(rand() * 2)));
        prog[c.id] = {
          startedAt: iso(start), readSections: Array.from({ length: readCount }, (_, i) => i), lastSection: readCount - 1,
          materialDone: false, materialDoneAt: null, attempts: 0, bestScore: null, lastScore: null, history: [],
          passed: false, passedAt: null, lastActivityAt: iso(start)
        };
        log(c.id, 'mulai', start);
      }
      for (let f = 0; f < plan.failed && cursor < assigned.length; f++, cursor++) {
        const c = assigned[cursor];
        const start = now - (3 + f * 2) * DAY;
        const quizAt = start + DAY * 0.8;
        prog[c.id] = {
          startedAt: iso(start), readSections: c.sections.map((_, i) => i), lastSection: c.sections.length - 1,
          materialDone: true, materialDoneAt: iso(start + DAY * 0.6), attempts: 1, bestScore: 60, lastScore: 60,
          history: [{ at: iso(quizAt), score: 60 }], passed: false, passedAt: null, lastActivityAt: iso(quizAt)
        };
        log(c.id, 'mulai', start);
        log(c.id, 'materi', start + DAY * 0.6);
        log(c.id, 'kuis-gagal', quizAt);
      }
      progress[u.nik] = prog;
    });

    activity.sort((a, b) => (a.at < b.at ? 1 : -1));
    const ann = ANNOUNCEMENTS.map(a => ({ id: a.id, title: a.title, body: a.body, at: iso(now - a.daysAgo * DAY) }));

    return {
      users: users, courses: courses, quizzes: quizzes, progress: progress, activity: activity,
      ann: ann, master: { jabatan: T.JABATAN.slice(), divisi: T.DIVISI.slice(), lokasi: T.LOKASI.slice() }, settings: { passScore: 80, defaultAttempts: 3 }
    };
  };

  T.DEMO_ACCOUNTS = [
    { label: 'Store Staff', nik: '2024101', password: DEMO_PASSWORD },
    { label: 'Store Leader (SH/ASH)', nik: '2022201', password: DEMO_PASSWORD },
    { label: 'Commercial Leader', nik: '2021301', password: DEMO_PASSWORD },
    { label: 'Admin HRD/L&D', nik: '2020001', password: ADMIN_PASSWORD }
  ];
})(window.TLC = window.TLC || {});
