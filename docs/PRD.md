# Product Requirements Document (PRD)
# EduFun Portal

| Item | Keterangan |
|---|---|
| Produk | EduFun Portal (e-learning berbasis web) |
| Objek penelitian | Sekolah, nama belum ditetapkan |
| Konteks | Skripsi Prodi Teknologi Informasi, Universitas Bina Sarana Informatika, 2026 |
| Stack | Next.js (App Router), TypeScript, Tailwind CSS, PostgreSQL, Prisma ORM |
| Model pengembangan | Waterfall: Analisa Kebutuhan, Desain, Code Generation, Testing, Support |
| Metode pengujian | Black Box Testing |
| Dokumen terkait | `docs/SRS.md` (ID kebutuhan FR-xxx-nn dipakai sama persis di kedua dokumen) |
| Repositori | `/home/aryo/Documents/skripsi_joki/elearning-portal` |

Konvensi penandaan:
- **[Asumsi]**: hal yang tidak dinyatakan di skripsi dan perlu dikonfirmasi.
- **[Turunan]**: kebutuhan yang tidak tertulis eksplisit di skripsi, tetapi diturunkan dari ruang lingkup (Bab 1.6).
- **[Usulan]**: target atau keputusan yang diusulkan dokumen ini, belum disepakati.
- Status implementasi: **Selesai**, **Sebagian**, **Belum**. Status diambil dari pemeriksaan kode, bukan dari rencana.

---

## 1. Ringkasan Produk

EduFun Portal adalah aplikasi e-learning berbasis web untuk sekolah. Aplikasi ini menjadi satu tempat untuk distribusi materi pembelajaran (dokumen, video, teks), pemberian dan pengumpulan tugas, pengerjaan kuis/kuesioner, serta pengelolaan nilai. Kuis pilihan ganda dinilai otomatis oleh sistem dengan rumus `Skor = (Jumlah Jawaban Benar / Jumlah Seluruh Soal) x 100`, dan hasilnya langsung tampil ke siswa setelah jawaban dikirim.

Pengguna terdiri dari empat role: Admin, Guru, Siswa kelas VII, VIII, dan IX, serta Orang Tua. Akun orang tua dihubungkan ke akun anaknya sehingga orang tua bisa melihat perkembangan belajar, ketuntasan pengumpulan tugas, dan nilai anak tanpa harus menunggu laporan dari sekolah. Antarmuka tersedia dalam Bahasa Indonesia dan Bahasa Inggris melalui Language Switcher.

Produk ini dibuat untuk mengganti cara kerja yang sekarang bertumpu pada grup pesan instan dan rekap nilai manual. Masalah yang diselesaikan: tugas yang tercecer dan terlambat dinilai, rekap nilai yang tidak terpusat, dan orang tua yang tidak punya akses langsung ke informasi akademik anak.

---

## 2. Latar Belakang dan Masalah

### 2.1 Masalah (Bab 1.2 / 3.2.1)

| No | Masalah | Dampak |
|---|---|---|
| M1 | Guru kesulitan mengelola, mendistribusikan, dan menilai tugas/PR dari ratusan siswa lintas kelas VII, VIII, dan IX melalui grup pesan instan | Tugas menumpuk dan tercecer, umpan balik ke siswa terlambat |
| M2 | Rekap nilai tugas dan kuis/kuesioner belum terkomputerisasi secara terpusat | Pembuatan laporan nilai ke sekolah dan orang tua menjadi lambat |
| M3 | Orang tua terbatas dalam memantau perkembangan akademik, ketuntasan pengumpulan tugas, dan nilai anak | Informasi perkembangan belajar siswa belum dapat diakses secara langsung melalui satu platform (Bab 3.2.1). Orang tua baru tahu kondisi anak saat laporan resmi atau saat ada masalah. [Asumsi] |

Selain itu siswa membutuhkan media terpusat untuk mengakses materi berupa dokumen dan video serta mengerjakan kuis/kuesioner.

### 2.2 Kondisi saat ini (sebelum sistem)

- **Distribusi tugas dan materi** dilakukan lewat grup pesan instan. File dan pesan bercampur dengan percakapan lain, sehingga mudah tertimbun.
- **Pengumpulan tugas** juga lewat pesan instan. Guru harus mencari dan mencocokkan sendiri siapa yang sudah dan belum mengumpulkan.
- **Rekap nilai** dikerjakan manual oleh guru menggunakan buku maupun lembar kerja terpisah (Bab 1.1), tidak tersimpan di satu basis data bersama.
- **Orang tua** memiliki keterbatasan akses untuk memantau perkembangan akademik, ketuntasan pengumpulan tugas, dan nilai anak secara langsung melalui sistem yang terintegrasi (Bab 1.2). Informasi nilai dan ketuntasan tugas hanya didapat dari laporan sekolah atau dari anak. [Asumsi]

Rincian lain mengenai cara kerja sekolah (jumlah guru, jumlah rombel per tingkat, format rapor) tidak dijelaskan di skripsi dan tidak dibahas di dokumen ini.

---

## 3. Tujuan dan Non-Tujuan

### 3.1 Tujuan (Bab 1.4)

| ID | Tujuan | Kebutuhan terkait |
|---|---|---|
| T1 | Membangun aplikasi e-learning berbasis Next.js dan PostgreSQL untuk distribusi materi, pengumpulan tugas, dan pengerjaan kuis | FR-GRU-02..06, FR-SIS-02..06 |
| T2 | Menyediakan pengelolaan nilai dan penilaian otomatis (automated grading) untuk mengurangi beban guru | FR-UMM-02, FR-GRU-07, FR-GRU-08, FR-SIS-07, FR-SIS-08 |
| T3 | Memberi akses kepada orang tua melalui akun yang terhubung dengan akun siswa | FR-ADM-04, FR-ORT-01..04 |

### 3.2 Non-tujuan

Hal-hal berikut berada di luar cakupan versi ini:

1. Administrasi keuangan, termasuk pembayaran SPP (dinyatakan di Bab 1.6).
2. Absensi harian biometrik (dinyatakan di Bab 1.6).
3. Absensi kehadiran harian dalam bentuk apa pun. [Asumsi]
4. Penyusunan rapor resmi semester dan perhitungan nilai akhir rapor. [Asumsi]
5. Kelas daring sinkron (video conference) dan forum diskusi/chat. [Asumsi]
6. Aplikasi mobile native (Android/iOS). [Asumsi] Sistem diakses melalui browser dan koneksi internet tanpa memasang aplikasi khusus (Bab 2.1.3, 3.2.2).
7. Notifikasi lewat email, SMS, atau WhatsApp. [Asumsi]
8. Penilaian otomatis untuk soal uraian/esai. Skripsi menyatakan jawaban uraian dinilai manual oleh guru.
9. Integrasi dengan sistem lain seperti Dapodik atau EMIS. [Asumsi]

---

## 4. Persona

### 4.1 Admin

| Aspek | Uraian |
|---|---|
| Peran | Pengelola data master: akun guru, siswa, orang tua, mata pelajaran, dan tingkat kelas VII/VIII/IX. Siapa yang memegang peran ini di sekolah (staf TU, operator, atau guru TIK) tidak disebut di skripsi. [Asumsi] |
| Kebutuhan | Mendaftarkan akun, menempatkan siswa ke kelas, menghubungkan akun orang tua dengan anaknya, menonaktifkan akun yang tidak aktif |
| Pain point | Data pengguna tersebar. Belum ada satu tempat untuk mengelola akun dan relasi orang tua-siswa |
| Arti sukses | Setiap siswa punya akun, berada di kelas yang benar, dan terhubung ke akun orang tuanya. Perubahan data cukup dilakukan sekali di satu tempat |

### 4.2 Guru

| Aspek | Uraian |
|---|---|
| Peran | Mengelola materi, membuat tugas dengan deadline, membuat kuis pilihan ganda dengan kunci jawaban, menilai tugas dan memberi umpan balik |
| Kebutuhan | Membagikan materi ke kelas tertentu, melihat siapa yang sudah dan belum mengumpulkan tugas, memberi nilai dan feedback, melihat hasil kuis tanpa mengoreksi manual |
| Pain point | Tugas dari ratusan siswa lintas kelas VII-IX masuk lewat grup pesan instan, tercecer, dan feedback terlambat. Rekap nilai dibuat manual |
| Arti sukses | Semua pengumpulan tugas ada di satu daftar per tugas. Nilai kuis pilihan ganda keluar otomatis. Rekap nilai tersedia tanpa diketik ulang |

### 4.3 Siswa (kelas VII, VIII, IX)

| Aspek | Uraian |
|---|---|
| Peran | Mengakses materi, mengumpulkan tugas, mengerjakan kuis, melihat nilai |
| Kebutuhan | Tahu tugas apa yang aktif dan kapan deadline-nya, mengumpulkan tugas tanpa takut tertimbun pesan lain, langsung tahu nilai kuis setelah mengirim jawaban |
| Pain point | Materi dan tugas tersebar di grup pesan. Tidak ada kepastian tugas sudah diterima guru. Nilai baru diketahui lama setelah pengumpulan |
| Arti sukses | Semua materi dan tugas kelasnya terlihat di satu halaman. Ada bukti tugas sudah terkumpul. Nilai kuis muncul begitu jawaban dikirim |

### 4.4 Orang Tua

| Aspek | Uraian |
|---|---|
| Peran | Memantau pembelajaran anak melalui akun yang dihubungkan Admin ke akun siswa |
| Kebutuhan | Melihat tugas yang sudah dan belum dikumpulkan anak, melihat nilai tugas dan kuis, melihat perkembangan belajar dari waktu ke waktu |
| Pain point | Tidak punya akses langsung ke informasi akademik anak. Tahu masalah setelah terlambat |
| Arti sukses | Setelah login, orang tua langsung melihat daftar anaknya beserta ketuntasan tugas dan nilai, tanpa perlu bertanya ke guru |

---

## 5. User Stories

Format: *Sebagai <role>, saya ingin <aksi>, agar <manfaat>.* Setiap story merujuk ID kebutuhan di SRS. KP = kriteria penerimaan.

### 5.1 Admin

| ID Story | User story | ID SRS | Kriteria penerimaan |
|---|---|---|---|
| US-ADM-01 | Sebagai Admin, saya ingin login dengan email, password, dan role Admin, agar hanya saya yang bisa mengelola data master | [FR-ADM-01] | Kredensial benar dan role cocok mengarah ke `/dashboard/admin`. Kredensial salah atau role tidak cocok menampilkan pesan gagal |
| US-ADM-02 | Sebagai Admin, saya ingin menambah, mengubah, menonaktifkan, dan menghapus akun guru, agar daftar guru di sistem sesuai kondisi sekolah | [FR-ADM-02] | Guru baru bisa login. Guru yang dinonaktifkan tidak bisa login. Email tidak boleh duplikat |
| US-ADM-03 | Sebagai Admin, saya ingin mengelola akun siswa dan menempatkannya di kelas VII, VIII, atau IX, agar siswa hanya melihat materi, tugas, dan kuis kelasnya | [FR-ADM-03] | Siswa yang ditempatkan di kelas tertentu melihat konten kelas itu saja setelah login |
| US-ADM-04 | Sebagai Admin, saya ingin mengelola akun orang tua dan menghubungkannya ke satu atau lebih akun siswa, agar orang tua bisa memantau anaknya | [FR-ADM-04] | Relasi tersimpan di `ParentStudent`. Pasangan orang tua-siswa yang sama tidak bisa dibuat dua kali. Orang tua hanya melihat anak yang terhubung |
| US-ADM-05 | Sebagai Admin, saya ingin mengelola data mata pelajaran beserta guru pengampunya, agar guru hanya membuat konten untuk mapel yang diampu | [FR-ADM-05] | Mapel baru muncul di pilihan mapel pada form guru pengampu |
| US-ADM-06 | Sebagai Admin, saya ingin mengelola data kelas dengan tingkat VII, VIII, dan IX, agar struktur kelas sesuai jenjang MTs | [FR-ADM-06] | Tingkat kelas hanya bisa bernilai VII, VIII, atau IX (disimpan 7/8/9, KT-07 a). Nilai lain ditolak |

### 5.2 Guru

| ID Story | User story | ID SRS | Kriteria penerimaan |
|---|---|---|---|
| US-GRU-01 | Sebagai Guru, saya ingin login dengan role Guru, agar bisa mengakses fitur pengajaran | [FR-GRU-01] | Diarahkan ke `/dashboard/teacher` setelah login berhasil |
| US-GRU-02 | Sebagai Guru, saya ingin mengunggah, mengubah, menerbitkan, dan menghapus materi berupa dokumen, video, atau teks untuk mapel dan kelas tertentu, agar siswa punya satu sumber materi | [FR-GRU-02] | Materi berstatus PUBLISHED terlihat oleh siswa di kelas tujuan. Materi DRAFT tidak terlihat oleh siswa |
| US-GRU-03 | Sebagai Guru, saya ingin membuat, mengubah, dan menghapus tugas untuk kelas tertentu, agar tugas tidak lagi tersebar di grup pesan | [FR-GRU-03] | Tugas muncul di daftar tugas siswa kelas tujuan. Guru hanya bisa membuat tugas untuk mapel/kelas yang diampu |
| US-GRU-04 | Sebagai Guru, saya ingin menentukan deadline setiap tugas, agar siswa tahu batas waktu pengumpulan | [FR-GRU-04] | Deadline tampil di halaman siswa. Pengumpulan setelah deadline ditandai terlambat (`isLate`) (KT-05 a, diputuskan 10 Des 2026) |
| US-GRU-05 | Sebagai Guru, saya ingin membuat dan mengelola kuis pilihan ganda untuk kelas tertentu, agar evaluasi dilakukan di sistem | [FR-GRU-05] | Kuis dengan minimal satu soal tersimpan dan tampil ke siswa kelas tujuan |
| US-GRU-06 | Sebagai Guru, saya ingin menandai tepat satu kunci jawaban untuk setiap soal pilihan ganda, agar sistem bisa menilai otomatis | [FR-GRU-06] | Soal tanpa kunci atau dengan lebih dari satu kunci ditolak saat disimpan. Kunci jawaban tidak pernah dikirim ke browser siswa |
| US-GRU-07 | Sebagai Guru, saya ingin melihat daftar siswa yang sudah mengerjakan kuis beserta nilainya, agar saya tahu hasil kelas tanpa mengoreksi manual | [FR-GRU-07] | Daftar per kuis berisi nama siswa, waktu kirim, jumlah benar, dan nilai |
| US-GRU-08 | Sebagai Guru, saya ingin melihat pengumpulan tugas per tugas, memberi nilai, dan menulis umpan balik, agar siswa cepat tahu hasil dan perbaikannya | [FR-GRU-08] | Nilai dan feedback tersimpan (`Submission.score`, `feedback`, `gradedBy`, `gradedAt`) dan terlihat oleh siswa dan orang tuanya |

### 5.3 Siswa

| ID Story | User story | ID SRS | Kriteria penerimaan |
|---|---|---|---|
| US-SIS-01 | Sebagai Siswa, saya ingin login dengan role Siswa, agar bisa mengakses materi dan tugas kelas saya | [FR-SIS-01] | Diarahkan ke `/dashboard/student` setelah login berhasil |
| US-SIS-02 | Sebagai Siswa, saya ingin melihat dan membuka materi dokumen, video, atau teks dari guru, agar bisa belajar dari satu tempat | [FR-SIS-02] | Hanya materi PUBLISHED untuk kelas siswa yang tampil. Dokumen bisa diunduh, video bisa diputar atau dibuka, teks bisa dibaca |
| US-SIS-03 | Sebagai Siswa, saya ingin melihat daftar tugas beserta deadline dan statusnya, agar tidak ada tugas yang terlewat | [FR-SIS-03] | Daftar menampilkan judul, mapel, deadline, dan status (belum dikumpulkan / dikumpulkan / dinilai / terlambat) |
| US-SIS-04 | Sebagai Siswa, saya ingin mengumpulkan tugas dalam bentuk teks dan/atau file sesuai jenis tugas, agar guru menerimanya langsung di sistem | [FR-SIS-04] | Setelah kirim, data tersimpan di `Submission` dan status tugas berubah menjadi "dikumpulkan" |
| US-SIS-05 | Sebagai Siswa, saya ingin mengerjakan kuis pilihan ganda dengan memilih satu jawaban per soal, agar bisa dievaluasi | [FR-SIS-05] | Siswa bisa berpindah antarsoal dan mengubah pilihan sebelum mengirim |
| US-SIS-06 | Sebagai Siswa, saya ingin mengirim jawaban kuis, agar jawaban saya tersimpan dan dinilai | [FR-SIS-06] | Jawaban per soal tersimpan di basis data. Soal yang tidak dijawab tetap terhitung dalam total soal |
| US-SIS-07 | Sebagai Siswa, saya ingin langsung melihat nilai kuis setelah mengirim jawaban, agar tahu hasil tanpa menunggu guru | [FR-SIS-07], [FR-UMM-02] | Nilai tampil di layar setelah kirim. Contoh: 8 dari 10 benar menghasilkan nilai 80 |
| US-SIS-08 | Sebagai Siswa, saya ingin melihat rekap semua nilai tugas dan kuis, agar tahu perkembangan belajar saya | [FR-SIS-08] | Rekap memuat semua nilai tugas yang sudah dinilai dan semua nilai kuis yang sudah dikirim |

### 5.4 Orang Tua

| ID Story | User story | ID SRS | Kriteria penerimaan |
|---|---|---|---|
| US-ORT-01 | Sebagai Orang Tua, saya ingin login dengan role Orang Tua, agar bisa memantau anak saya | [FR-ORT-01] | Diarahkan ke dashboard orang tua yang tersedia, bukan halaman 404 |
| US-ORT-02 | Sebagai Orang Tua, saya ingin melihat ringkasan perkembangan belajar anak, agar tahu kondisi akademiknya | [FR-ORT-02] | Dashboard menampilkan daftar anak yang terhubung beserta ringkasan nilai dan aktivitas terbaru |
| US-ORT-03 | Sebagai Orang Tua, saya ingin melihat tugas mana yang sudah dan belum dikumpulkan anak, agar bisa mengingatkannya sebelum deadline | [FR-ORT-03] | Daftar tugas per anak dengan status dikumpulkan / belum / terlambat |
| US-ORT-04 | Sebagai Orang Tua, saya ingin melihat nilai tugas dan kuis anak, agar tidak perlu menunggu laporan sekolah | [FR-ORT-04] | Nilai yang tampil sama dengan yang dilihat siswa. Orang tua tidak bisa melihat data siswa yang tidak terhubung |

### 5.5 Umum

| ID Story | User story | ID SRS | Kriteria penerimaan |
|---|---|---|---|
| US-UMM-01 | Sebagai pengguna, saya ingin mengganti bahasa antarmuka antara Indonesia dan Inggris, agar bisa memakai bahasa yang saya pahami | [FR-UMM-01] | Semua teks antarmuka di halaman yang dibuka berganti bahasa. Pilihan tetap tersimpan saat halaman dimuat ulang |
| US-UMM-02 | Sebagai Siswa dan Guru, saya ingin kuis pilihan ganda dinilai otomatis sesuai rumus skripsi, agar nilai konsisten dan cepat | [FR-UMM-02] | `nilai = (jumlah_benar / total_soal) x 100`, sesuai pseudocode Bab 3.3. Hasil tersimpan di basis data |
| US-UMM-03 | Sebagai pihak sekolah, saya ingin setiap role hanya bisa membuka halaman dan data miliknya, agar data siswa terlindungi | [FR-UMM-03] | Membuka halaman role lain mengalihkan pengguna. API role lain mengembalikan 401/403, bukan 500 |
| US-UMM-04 | Sebagai pengguna, saya ingin logout, agar akun saya aman saat memakai perangkat bersama | [FR-UMM-04] | Setelah logout, halaman yang dilindungi mengarah ke halaman login |

---

## 6. Alur Pengguna Utama

### 6.1 Kuis: guru membuat kuis, siswa mengerjakan, nilai otomatis, orang tua melihat

1. Guru login dan membuka menu Kuis.
2. Guru mengisi judul, mapel, kelas, dan batas waktu pengerjaan (opsional).
3. Guru menambahkan soal pilihan ganda. Untuk setiap soal guru mengisi opsi jawaban dan menandai tepat satu opsi sebagai kunci. [FR-GRU-05, FR-GRU-06]
4. Sistem menyimpan kuis. Kunci jawaban disimpan di basis data dan tidak dikirim ke browser siswa.
5. Siswa kelas tujuan login dan membuka menu Kuis. Kuis baru muncul di daftar.
6. Siswa memulai kuis, memilih jawaban per soal, lalu menekan Kirim. [FR-SIS-05, FR-SIS-06]
7. Server menjalankan algoritma Bab 3.3. `jumlah_benar` dimulai dari 0. Setiap jawaban dibandingkan dengan kunci. Jawaban benar menambah 1, jawaban salah atau kosong menambah 0. Nilai dihitung `(jumlah_benar / total_soal) x 100`. [FR-UMM-02]
8. Server menyimpan jawaban per soal dan nilai akhir ke basis data.
9. Layar siswa langsung menampilkan nilai, misalnya 80 untuk 8 dari 10 jawaban benar. [FR-SIS-07]
10. Nilai masuk ke rekap nilai siswa. [FR-SIS-08]
11. Guru membuka hasil kuis dan melihat daftar siswa beserta nilainya. [FR-GRU-07]
12. Orang tua login dan melihat nilai kuis anak di dashboard orang tua. [FR-ORT-04]

### 6.2 Tugas: guru memberi tugas, siswa mengumpulkan, guru menilai, orang tua memantau

1. Guru membuat tugas: judul, deskripsi, mapel, kelas, deadline, jenis pengumpulan (teks, file, atau keduanya). [FR-GRU-03, FR-GRU-04]
2. Siswa kelas tujuan melihat tugas di daftar beserta sisa waktu. [FR-SIS-03]
3. Siswa mengisi jawaban teks dan/atau mengunggah file, lalu mengirim. [FR-SIS-04]
4. Sistem menyimpan pengumpulan. Bila dikirim setelah deadline, pengumpulan ditandai terlambat (`isLate = true`). (KT-05 a, diputuskan 10 Des 2026)
5. Orang tua melihat status tugas anak berubah menjadi "dikumpulkan", atau tetap "belum dikumpulkan" bila belum. [FR-ORT-03]
6. Guru membuka daftar pengumpulan untuk tugas itu, membuka satu pengumpulan, mengisi nilai dan umpan balik, lalu menyimpan. [FR-GRU-08]
7. Siswa melihat nilai dan umpan balik di halaman tugas dan di rekap nilai. [FR-SIS-08]
8. Orang tua melihat nilai tugas anak. [FR-ORT-04]

### 6.3 Admin: mendaftarkan siswa dan menghubungkan orang tua

1. Admin login dan membuka Kelola Kelas. Admin memastikan kelas tingkat VII, VIII, dan IX untuk tahun ajaran berjalan sudah ada. [FR-ADM-06]
2. Admin membuka Kelola Mata Pelajaran dan menetapkan guru pengampu untuk setiap mapel di setiap kelas. [FR-ADM-05]
3. Admin membuka Kelola Siswa, menambah akun siswa (nama, email, password awal), dan menempatkannya di satu kelas. [FR-ADM-03]
4. Admin membuka Kelola Orang Tua, menambah akun orang tua, lalu memilih satu atau lebih siswa sebagai anaknya. [FR-ADM-04]
5. Sistem menyimpan relasi di tabel `ParentStudent`.
6. Admin menyerahkan email dan password awal ke siswa dan orang tua. Cara penyerahannya ditentukan sekolah. [Asumsi]
7. Orang tua login dan langsung melihat anak yang terhubung. [FR-ORT-01, FR-ORT-02]

---

## 7. Cakupan Fitur, Prioritas, dan Status

Prioritas memakai MoSCoW: **M** = Must, **S** = Should, **C** = Could, **W** = Won't (versi ini). Status berdasarkan kode di `master` commit `d87475b` ditambah `feat/batasi-jenis-berkas` , `fix/nfr-tersisa`, dan `feat/hapus-nama-sekolah` (17 Des 2026).

Pemetaan ke skala prioritas SRS (Bagian 3):

| PRD (MoSCoW) | SRS | Arti |
|---|---|---|
| M | Wajib | Harus ada agar tujuan skripsi tercapai |
| S | Penting | Diperlukan agar sistem layak dipakai |
| C | Opsional | Dikerjakan bila waktu cukup |
| W | - | Di luar cakupan versi ini (Bagian 3.2) |

### 7.1 Kebutuhan fungsional

| ID | Kebutuhan | Prioritas | Status | Catatan kondisi kode |
|---|---|---|---|---|
| FR-ADM-01 | Login Admin | M | Selesai | Login NextAuth Credentials berjalan. `/dashboard/admin` dijaga `requireAdmin()` sejak `feat/redesign-ui` (B5) |
| FR-ADM-02 | Kelola data guru (CRUD) | M | Selesai | `feat/admin-akun`: halaman `/admin/users` (tab Guru) dan API akun admin; tambah, ubah, reset kata sandi, nonaktifkan, cari nama atau email; email kembar 409; guru yang punya data belajar atau masih mengampu mapel hanya bisa dinonaktifkan (KT-26, KT-28) |
| FR-ADM-03 | Kelola data siswa + penempatan kelas | M | Selesai | `feat/admin-akun`: tab Siswa; kelas wajib saat membuat siswa (KT-18 a), pindah kelas langsung mengubah isi yang dilihat siswa, saring per kelas |
| FR-ADM-04 | Kelola data orang tua + hubungkan ke siswa [Turunan untuk penghubungan] | M | Selesai | Akun orang tua dikelola di tab Orang tua (`feat/admin-akun`). Anak dihubungkan dan dilepas di form akun orang tua (`feat/admin-tautan-orang-tua`); pasangan yang sama ditolak (409 `already_linked`, form menampilkan "Sudah terhubung"), dan melepas anak langsung menutup akses orang tua. Akun orang tua boleh tanpa anak, siswa nonaktif boleh dihubungkan (KT-29) |
| FR-ADM-05 | Kelola data mata pelajaran | M | Selesai | `feat/admin-mapel`: halaman `/admin/subjects` dan API mapel admin; mapel per kelas (KT-08 a), guru pengampu boleh kosong, KKM 0-100 diubah admin, nama kembar di kelas yang sama ditolak (KT-27); hapus hanya mapel kosong (KT-26) |
| FR-ADM-06 | Kelola tingkat kelas VII, VIII, IX | M | Selesai | `feat/admin-kelas`: halaman `/admin/classes` dan API kelas admin; tingkat hanya VII, VIII, IX (selain itu 400), kelas kembar di tahun ajaran yang sama 409, hapus hanya kelas kosong (KT-26). Penetapan mapel per kelas ada di FR-ADM-05 (`feat/admin-mapel`) dan penempatan siswa di FR-ADM-03 (`feat/admin-akun`) |
| FR-GRU-01 | Login Guru | M | Selesai | |
| FR-GRU-02 | Kelola materi (dokumen/video/teks) | M | Selesai | Daftar, lihat, dan buat materi berjalan (B1 diperbaiki di `fix/api-foundation`, masukan divalidasi zod). Ubah dan hapus materi oleh pembuatnya selesai di `feat/materi-edit-hapus` (UJ-24). `feat/materi-video-dokumen` (KT-09): jenis Dokumen dan Gambar diunggah ke Supabase Storage, Video berupa tautan, Teks tanpa berkas; berkas lama terhapus saat diganti atau materinya dihapus (UJ-20, UJ-21) |
| FR-GRU-03 | Buat dan kelola tugas | M | Selesai | Buat, ubah, nonaktifkan, dan hapus, divalidasi di server dan hanya untuk mapel yang diampu (`fix/validasi-tugas`, `feat/kelola-tugas`). Guru bisa melampirkan satu berkas (KT-24, `feat/unggah-berkas`). Tugas yang sudah dikumpulkan siswa hanya bisa dinonaktifkan; nilai maksimal dan cara pengumpulannya tetap bisa diubah (KT-25) |
| FR-GRU-04 | Tentukan deadline tugas | M | Selesai | Deadline wajib dan harus setelah waktu sekarang, diperiksa di server (`fix/validasi-tugas`). Bisa diubah dan langsung terlihat siswa (`feat/kelola-tugas`) |
| FR-GRU-05 | Buat dan kelola kuis pilihan ganda | M | Selesai | Buat kuis dengan 2-6 opsi per soal dan validasi server lengkap (`feat/validasi-kuis-server`). Ubah, nonaktifkan, dan hapus dari halaman kuis; soal, kunci, dan batas waktu terkunci serta kuis tidak bisa dihapus setelah ada siswa yang mulai mengerjakan (KT-21 a, `feat/kelola-kuis`) |
| FR-GRU-06 | Tentukan kunci jawaban | M | Selesai | Radio kunci di form; server menolak soal tanpa tepat satu kunci (`feat/validasi-kuis-server`) |
| FR-GRU-07 | Lihat hasil dan nilai kuis siswa | M | Selesai | Halaman `/teacher/quizzes/[id]` dan GET `/api/quizzes/[id]/results` (hanya guru pemilik): per siswa waktu kirim, jumlah benar, nilai, ketuntasan, serta siswa yang sedang dan belum mengerjakan (`feat/hasil-kuis-guru`) |
| FR-GRU-08 | Nilai tugas + umpan balik | M | Selesai | Halaman pengumpulan per tugas, beri dan ubah nilai serta umpan balik; `Submission` dan `Grade` dalam satu transaksi (`feat/penilaian-tugas`). Orang tua melihat nilai dan umpan balik di `/parent/grades` (`feat/orang-tua-tugas-nilai`, UJ-40) |
| FR-SIS-01 | Login Siswa | M | Selesai | |
| FR-SIS-02 | Lihat dan akses materi | M | Selesai | `feat/materi-video-dokumen`: teks terbaca, dokumen dibuka lewat Buka dokumen (PDF tampil di browser), video YouTube diputar di dialog materi dan tautan video lain dibuka lewat Buka video, gambar tampil langsung (UJ-45). Halaman dijaga di server |
| FR-SIS-03 | Lihat tugas dari guru | M | Selesai | Daftar, sisa waktu, status (Terlambat, Belum dinilai, nilai), jawaban yang dikirim, dan umpan balik guru tampil (`feat/pengumpulan-tugas-teks`) |
| FR-SIS-04 | Kumpulkan tugas | M | Selesai | Jawaban teks dan/atau berkas lewat POST `/api/assignments/[id]/submit`: kirim ulang selama belum dinilai, kiriman setelah deadline ditandai terlambat (`feat/pengumpulan-tugas-teks`, `feat/unggah-berkas`) |
| FR-SIS-05 | Kerjakan kuis pilihan ganda | M | Selesai | Mulai di server, navigasi soal, hitung mundur dan kirim otomatis, penanda soal yang belum dijawab (`feat/penilaian-otomatis-kuis`) |
| FR-SIS-06 | Kirim jawaban kuis | M | Selesai | POST `/api/quizzes/[id]/submit`, satu transaksi, satu kali pengerjaan (`feat/penilaian-otomatis-kuis`) |
| FR-SIS-07 | Nilai kuis langsung tampil | M | Selesai | Layar hasil "8 dari 10 soal benar", nilai, Tuntas/Belum tuntas, KKM |
| FR-SIS-08 | Hasil dan rekap nilai | M | Selesai | Nilai kuis masuk rekap otomatis dengan label ketuntasan, nilai tugas masuk begitu guru menilai (`feat/penilaian-tugas`) |
| FR-ORT-01 | Login Orang Tua | M | Selesai | Login berhasil dan masuk ke `/dashboard/parent`, yang sejak `feat/dashboard-orang-tua` berisi daftar anak dan ringkasan. Menu orang tua: Beranda, Tugas, Nilai (`feat/orang-tua-tugas-nilai`) |
| FR-ORT-02 | Lihat perkembangan belajar anak | M | Selesai | `feat/api-orang-tua` dan `feat/dashboard-orang-tua`: daftar anak tertaut dengan pemilih anak (KT-23 a), ringkasan kelas, tugas belum dikumpulkan dan ketuntasan, nilai terbaru, materi, kuis sudah dari total, rata-rata nilai, baca saja. Anak lain ditolak (UJ-63), tanpa anak muncul "Belum ada anak terhubung, hubungi admin." (UJ-64) |
| FR-ORT-03 | Pantau ketuntasan tugas anak | M | Selesai | Halaman `/parent/assignments` (`feat/orang-tua-tugas-nilai`): tugas dikelompokkan lewat tenggat (ditandai merah, paling atas), belum dikumpulkan, dan sudah dikumpulkan, dengan ketuntasan. Label status sama persis dengan halaman siswa (UJ-65) |
| FR-ORT-04 | Lihat nilai anak | M | Selesai | Halaman `/parent/grades`: riwayat nilai per mapel dengan rata-rata, KKM, dan umpan balik guru, sama dengan rekap siswa (UJ-66). Tambahan pilihan mapel atas persetujuan pemilik proyek |
| FR-UMM-01 | Dwibahasa ID/EN | M | Selesai | Semua halaman yang ada memakai kamus `id`/`en`, default Indonesia, pilihan tersimpan (diuji di `feat/redesign-ui`) |
| FR-UMM-02 | Penilaian otomatis kuis PG | M | Selesai | `src/lib/grading.ts`: `nilai = benar / total x 100`, diuji dengan tabel SRS 4.5 (`feat/penilaian-otomatis-kuis`) |
| FR-UMM-03 | Kontrol akses berbasis role [Turunan] | M | Selesai | Semua halaman memakai `requireX()` dan semua route API memakai `requireApiRole()` (401 tanpa sesi, 403 role salah; `feat/redesign-ui`, `fix/api-foundation`). Materi, tugas, dan kuis hanya bisa dibuat untuk mapel yang diampu, dengan isian divalidasi zod (`feat/validasi-kuis-server`, `fix/validasi-tugas`). Orang tua punya halaman sendiri dan hanya membaca data anak tertaut (`feat/api-orang-tua`, `feat/orang-tua-tugas-nilai`). Sesi dicek ulang sejak `fix/sesi-isactive`. Belum ada `middleware.ts`, tetapi itu bukan kriteria penerimaan. Halaman dan API baru di langkah 21 sampai 25 juga wajib dijaga |
| FR-UMM-04 | Logout [Turunan] | M | Selesai | Keluar dari sidebar atau menu akun mengarah ke `/auth/login`; halaman terproteksi setelahnya dialihkan ke login (diuji di `feat/redesign-ui`) |

### 7.2 Fitur pendukung di luar katalog

| Fitur | Prioritas | Status | Catatan |
|---|---|---|---|
| Unggah berkas sungguhan (materi dokumen dan tugas bertipe FILE/BOTH) ke penyimpanan server | M | Selesai | Tugas selesai di `feat/unggah-berkas`, materi Dokumen dan Gambar di `feat/materi-video-dokumen`: berkas disimpan di Supabase Storage (KT-09 b), paling besar 50 MB. Jenisnya dibatasi ke PDF, DOC/DOCX, PPT/PPTX, JPG/PNG sejak `feat/batasi-jenis-berkas` (NFR-16). Seed punya satu tugas FILE |
| Statistik nyata di dashboard admin, guru, siswa | S | Selesai | Dashboard guru dan siswa menghitung ringkasan dari API tugas, kuis, dan nilai (sejak `feat/redesign-ui`). Dashboard admin menampilkan jumlah akun guru, siswa, dan orang tua, jumlah kelas, dan jumlah mapel dari GET `/api/admin/stats` (langkah 23, `feat/admin-statistik`, KT-15 b) |
| Timer hitung mundur kuis | M | Selesai | Hitung mundur dari jam server, kirim otomatis saat waktu habis, server menerima sampai 60 detik setelah batas (KT-20 a). Jawaban tersimpan di server setiap dipilih; bila waktu habis tanpa dikirim, jawaban tersimpan itu yang dinilai. Dikerjakan bersama penilaian otomatis (`feat/penilaian-otomatis-kuis`) |
| Ekspor nilai ke CSV untuk guru | C | Belum | Tombol tanpa fungsi sudah dihapus di `feat/redesign-ui`; fitur belum dibuat |
| Filter nilai di halaman guru | C | Selesai | Kolom cari di `/teacher/grades` menyaring nilai menurut nama siswa atau mapel (`feat/redesign-ui`) |
| Hapus tautan `/admin/analytics` dan ganti dengan angka ringkas di dashboard admin (KT-15) | S | Selesai | Tautan sudah dihapus di `feat/redesign-ui` (tidak ada lagi `analytics` di `src`). Halaman analitik tidak dibangun (KT-15 b). Penggantinya angka ringkas di dashboard admin (langkah 23, `feat/admin-statistik`) |
| Nilai huruf (A/B/C/D) | W | Tidak dipakai (seed tidak mengisi) | Tidak dibahas skripsi |
| Pembayaran SPP, absensi biometrik | W | - | Di luar cakupan (Bab 1.6) |

### 7.3 Kebutuhan nonfungsional (Bab 3.2.2)

Skripsi Bab 3.2.2 menetapkan tiga kebutuhan nonfungsional. Rincian terukurnya ada di SRS Bagian 7 (NFR-01 s.d. NFR-18).

| Kebutuhan (skripsi) | Isi | NFR di SRS |
|---|---|---|
| Perangkat keras | Komputer, laptop, atau perangkat lain yang mendukung browser dan koneksi internet | NFR-17 |
| Perangkat lunak | Sistem operasi pendukung pengembangan, Next.js, TypeScript, Tailwind CSS, PostgreSQL, Prisma ORM, browser modern | NFR-11, NFR-13, NFR-14 |
| Akses sistem | Koneksi internet dan browser, dengan layanan sesuai hak akses masing-masing pengguna | NFR-02, NFR-13 |

Kebutuhan nonfungsional lain di SRS (keamanan, kinerja, usability, keandalan, batas unggah) berstatus Turunan atau [Asumsi] dan mengikuti sumber yang tercatat di SRS.

---

## 8. Analisis Gap: Skripsi vs Kode

| No | Dijanjikan skripsi | Kondisi kode | Bukti |
|---|---|---|---|
| G1 | Penilaian otomatis kuis PG, `Skor = benar / total x 100`, tampil langsung (Bab 2.1.4, 3.3) | **Ditutup** di `feat/penilaian-otomatis-kuis`: `src/lib/grading.ts` dipanggil POST `/api/quizzes/[id]/submit`, dan nilai langsung tampil. Dulu: tombol kirim hanya `alert(...)` | `src/lib/grading.ts`, `src/app/api/quizzes/[id]/submit/route.ts` |
| G2 | Jawaban siswa dibandingkan per soal dengan kunci (`jawaban_siswa[i] = kunci_jawaban[i]`) | **Ditutup** di `feat/validasi-kuis-server`: tabel `QuizAnswer` menyimpan jawaban siswa per soal dan diisi saat kirim kuis. Dulu: `Answer` hanya opsi jawaban dan kunci | `prisma/schema.prisma` (model `QuizAnswer`) |
| G3 | Siswa mengumpulkan tugas lewat sistem | **Ditutup** di `feat/pengumpulan-tugas-teks` dan `feat/unggah-berkas`: siswa mengirim jawaban teks dan/atau berkas lewat POST `/api/assignments/[id]/submit` dan `/upload`. Dulu: tombol kirim hanya `alert(...)` | `src/app/api/assignments/[id]/submit/route.ts`, `src/app/api/assignments/[id]/upload/route.ts` |
| G4 | Guru menilai tugas dan memberi umpan balik | **Ditutup** di `feat/penilaian-tugas`: halaman `/teacher/assignments/[id]` dan PATCH `/api/submissions/[id]/grade` menulis `Submission` dan `Grade` dalam satu transaksi | `src/app/api/submissions/[id]/grade/route.ts` |
| G5 | Guru melihat hasil kuis siswa | **Ditutup** di `feat/hasil-kuis-guru`: halaman `/teacher/quizzes/[id]` dan GET `/api/quizzes/[id]/results` menampilkan hasil per siswa | `src/app/api/quizzes/[id]/results/route.ts` |
| G6 | Orang tua memantau perkembangan, ketuntasan tugas, dan nilai anak | **Ditutup** di `feat/api-orang-tua`, `feat/dashboard-orang-tua`, dan `feat/orang-tua-tugas-nilai`: orang tua punya Beranda, Tugas, dan Nilai anak | `src/app/dashboard/parent/`, `src/app/parent/`, `src/lib/parent.ts` |
| G7 | Admin mengelola guru, siswa, orang tua, mapel, kelas VII-IX | **Ditutup** di `feat/admin-kelas`, `feat/admin-mapel`, `feat/admin-akun`, `feat/admin-tautan-orang-tua`, dan `feat/admin-statistik`: `/admin/classes`, `/admin/subjects`, dan `/admin/users` untuk akun guru, siswa, dan orang tua beserta anak setiap orang tua. Beranda admin menampilkan jumlah akun per role, kelas, dan mapel dari GET `/api/admin/stats` (langkah 23, KT-15 b) | `src/app/admin/`, `src/app/api/admin/`, `src/app/dashboard/admin/` |
| G8 | Hak akses sesuai role | **Diperbaiki untuk halaman** di `feat/redesign-ui` (`requireAdmin()`, `requireTeacher()`, `requireStudent()` dipanggil). Belum ada `middleware.ts`. Dulu: `requireAdmin()` dikomentari sehingga dashboard admin terbuka untuk siapa saja. Halaman materi guru dan siswa tidak memanggil guard. Tidak ada `middleware.ts` | `src/app/dashboard/admin/page.tsx:5`, `src/app/teacher/materials/page.tsx:5`, `src/app/student/materials/page.tsx:5` |
| G9 | Guru mengelola materi dokumen/video/teks | **Ditutup** di `fix/api-foundation`, `feat/materi-edit-hapus`, dan `feat/materi-video-dokumen`: buat, ubah, dan hapus materi Teks, Dokumen, Video, dan Gambar; kepemilikan dicek lewat `teacher.userId` (`src/lib/ownership.ts`); dokumen dan gambar diunggah ke Supabase Storage, video berupa tautan (KT-09) | `src/app/teacher/materials/client-page.tsx`, `src/app/api/materials/`, `src/lib/materials.ts`, `src/components/material-detail.tsx` |
| G10 | "Kelola" materi, tugas, kuis (tambah, ubah, hapus) | **Ditutup**: kuis (`feat/kelola-kuis`), tugas (`feat/kelola-tugas`), dan materi (`feat/materi-edit-hapus`) punya PATCH dan DELETE beserta tombolnya. Materi hanya bisa diubah dan dihapus oleh pembuatnya | `src/app/api/materials/[id]/route.ts`, `src/app/teacher/materials/client-page.tsx`, `src/app/api/assignments/[id]/route.ts`, `src/app/api/quizzes/[id]/route.ts` |
| G11 | Siswa kelas VII, VIII, IX | Seed dan komentar schema sudah 7-9 (`chore/seed-mts`). Validasi di API kelas admin menolak tingkat selain 7, 8, 9 dengan 400 (`feat/admin-kelas`, UJ-17, `src/lib/schemas/class.ts`); basis data belum punya CHECK | `src/lib/dictionaries/id.ts:35`, `src/app/layout.tsx:10` |
| G12 | Kuis pilihan ganda dengan satu kunci jawaban | **Ditutup** di `feat/validasi-kuis-server`: enum hanya MULTIPLE_CHOICE, server memastikan tepat satu kunci | `prisma/schema.prisma` (enum QuestionType), `src/app/api/quizzes/route.ts` |
| G13 | Nilai kuis skala 0-100 | Seed sudah `maxScore = 100` tanpa skor kuis palsu (`chore/seed-mts`). Isian `maxScore` dan KKM sudah dihapus dari form, dan server selalu menyimpan 100 serta mengabaikan bobot `Question.score` (`feat/validasi-kuis-server`) | `src/app/api/quizzes/route.ts` |
| G14 | Seed kuis layak diuji | **Selesai** (`chore/seed-mts`): 4 kuis, masing-masing 10 soal dengan 4 opsi dan tepat 1 kunci | `src/lib/seed.ts` |
| G15 | Antarmuka dwibahasa | **Ditutup** di `feat/redesign-ui`: semua halaman yang ada memakai kamus `id`/`en` (FR-UMM-01, UJ-67) | `src/app/student/quizzes/client-page.tsx`, `src/app/student/grades/client-page.tsx`, `src/app/teacher/materials/page.tsx` |
| G16 | Respons akses ditolak yang jelas (relevan untuk Black Box Testing) | **Ditutup** di `fix/api-foundation` (`src/lib/api-guard.ts`). Dulu: `requireX()` dipanggil di dalam `try/catch` di API, sehingga akses tanpa izin dibalas 500, bukan 401/403 | `src/app/api/materials/route.ts`, `src/app/api/student/materials/route.ts` |

---

## 9. Rencana Rilis / Milestone

Urutan disusun berdasarkan dampak ke skripsi. Setiap milestone ditutup dengan uji manual alur terkait sebelum lanjut.

### M1. Pengerjaan kuis dan penilaian otomatis

- **Status**: Selesai (langkah 5 sampai 8, PR #8 s.d. #11; timer digabung ke langkah 6).
- **Lingkup**
  - Tabel baru untuk jawaban siswa per soal, `QuizAnswer` (submissionId, questionId, answerId). Sudah dibuat di `feat/validasi-kuis-server`.
  - Endpoint kirim jawaban kuis `POST /api/quizzes/[id]/submit` (`feat/penilaian-otomatis-kuis`).
  - Fungsi penilaian di server yang mengikuti pseudocode Bab 3.3 apa adanya: tidak berbobot, soal kosong dihitung salah.
  - Simpan nilai ke `Submission.score` dan buat record `Grade`.
  - Tampilkan nilai di layar siswa setelah kirim.
  - Validasi tepat satu kunci per soal saat guru membuat kuis.
  - Validasi kuis: kuis tanpa soal ditolak, soal tanpa teks atau dengan opsi kurang dari 2 ditolak. Tipe soal dibatasi sesuai keputusan KT-01 (rekomendasi: hanya `MULTIPLE_CHOICE`).
  - Edit, nonaktifkan (`Quiz.isActive`), dan hapus kuis, termasuk endpoint PUT/PATCH/DELETE dan handler tombol di halaman guru.
  - Timer hitung mundur untuk kuis yang punya `timeLimit`, dengan kirim otomatis saat waktu habis [Asumsi].
  - Halaman hasil kuis untuk guru.
- **ID kebutuhan**: FR-GRU-05, FR-GRU-06, FR-GRU-07, FR-SIS-05, FR-SIS-06, FR-SIS-07, FR-SIS-08, FR-UMM-02.
- **Definisi selesai**
  - Kuis 10 soal dengan 8 jawaban benar menghasilkan nilai 80. Semua benar menghasilkan 100, semua kosong menghasilkan 0.
  - Kunci jawaban tidak ada di respons API yang diterima siswa.
  - Nilai tampil tanpa memuat ulang halaman dan muncul di rekap nilai siswa.
  - Alert "Grading not implemented in demo" sudah dihapus.
  - Guru melihat daftar siswa dan nilai untuk kuis yang dibuatnya.
  - Guru bisa mengubah, menonaktifkan, dan menghapus kuis. Kuis tanpa soal, soal dengan opsi kurang dari 2, dan tipe soal di luar keputusan KT-01 ditolak dengan pesan, bukan 500.

### M2. Dashboard Orang Tua

- **Status**: Selesai (langkah 15 sampai 17, PR #18, #20, #21).
- **Lingkup**: halaman `/dashboard/parent` dengan pemilih anak, `/parent/assignments`, dan `/parent/grades` (menu Beranda, Tugas, Nilai), endpoint data anak yang hanya mengembalikan siswa yang terhubung lewat `ParentStudent`, ringkasan nilai, dan status ketuntasan tugas per anak.
- **ID kebutuhan**: FR-ORT-01, FR-ORT-02, FR-ORT-03, FR-ORT-04, FR-UMM-03.
- **Definisi selesai**
  - Login `parent1@school.com` tidak lagi berakhir di 404.
  - Orang tua melihat anak yang terhubung, status setiap tugas (dikumpulkan / belum / terlambat), dan nilai tugas serta kuis.
  - Permintaan data untuk siswa yang tidak terhubung ditolak dengan 403.

### M3. Pengumpulan tugas, penilaian, dan umpan balik

- **Status**: Selesai (langkah 10 sampai 14, PR #13 s.d. #17; nilai dan umpan balik untuk orang tua selesai di langkah 17, PR #21).
- **Lingkup**
  - Endpoint dan form pengumpulan tugas (teks, file, atau keduanya sesuai `submissionType`). Penanda `isLate` diisi otomatis (KT-05 a, diputuskan 10 Des 2026). Pengumpulan ulang mengikuti KT-06.
  - Unggah berkas untuk tugas bertipe FILE/BOTH ke Supabase Storage, paling besar 50 MB, hanya PDF, DOC/DOCX, PPT/PPTX, JPG/PNG (KT-09 b, NFR-16).
  - Halaman daftar pengumpulan per tugas untuk guru, form nilai dan feedback yang menulis ke `Submission` dan `Grade`.
  - Edit dan hapus tugas.
- **ID kebutuhan**: FR-SIS-03, FR-SIS-04, FR-GRU-03, FR-GRU-04, FR-GRU-08, FR-SIS-08, FR-ORT-03.
- **Definisi selesai**
  - Alert "Submission feature coming soon" sudah dihapus.
  - Pengumpulan tersimpan dan terlihat oleh guru.
  - Nilai dan feedback dari guru terlihat oleh siswa dan orang tuanya.
  - Pengumpulan setelah deadline tertandai terlambat. (KT-05 a, diputuskan 10 Des 2026)

### M4. CRUD Admin dan relasi orang tua-siswa

- **Status**: Selesai (langkah 18 sampai 23, PR #22 s.d. #24 dan #26 s.d. #28). Sudah selesai: `requireAdmin()`, logout `signOut`, dan hapus tautan `/admin/analytics` (`feat/redesign-ui`), `/admin/classes` (`feat/admin-kelas`), `/admin/subjects` (`feat/admin-mapel`), `/admin/users` dan penempatan siswa (`feat/admin-akun`), tautan orang tua dan anak (`feat/admin-tautan-orang-tua`), angka ringkas dashboard admin (`feat/admin-statistik`).
- **Lingkup**
  - Halaman dan endpoint `/admin/users` (guru, siswa, orang tua), `/admin/classes`, `/admin/subjects`.
  - Penempatan siswa ke kelas dan penghubungan orang tua ke siswa.
  - Aktifkan kembali `requireAdmin()`.
  - Logout memanggil `signOut({ callbackUrl: '/auth/login' })`.
  - Statistik dashboard admin dari data nyata. [Should]
  - Hapus tautan `/admin/analytics` di navigasi dan dashboard admin, ganti dengan angka ringkas di dashboard admin (KT-15). [Should]
- **ID kebutuhan**: FR-ADM-01, FR-ADM-02, FR-ADM-03, FR-ADM-04, FR-ADM-05, FR-ADM-06, FR-UMM-03, FR-UMM-04.
- **Definisi selesai**
  - Admin bisa membuat akun siswa dan orang tua, menghubungkan keduanya, lalu orang tua tersebut bisa login dan melihat anaknya.
  - Akun yang dinonaktifkan tidak bisa login.
  - Pengguna non-admin yang membuka `/dashboard/admin` atau `/admin/*` dialihkan.
  - Setelah logout dari dashboard mana pun, pengguna berada di `/auth/login`, dan dashboard admin tidak tampil lagi.
  - Tidak ada tautan ke `/admin/analytics`.

### M5. Penyesuaian data kelas VII-IX dan perbaikan sisa

- **Status**: Selesai: seed VII-IX, kuis seed, dan skala 0-100 (`chore/seed-mts`, `feat/validasi-kuis-server`), perbaikan buat materi (`fix/api-foundation`), terjemahan halaman dan guard halaman materi (`feat/redesign-ui`), ubah dan hapus materi (`feat/materi-edit-hapus`), materi dokumen, video, dan gambar (`feat/materi-video-dokumen`), serta teks bertema sekolah dasar di README dan PROJECT_INFO.md (`chore/rapikan-repo`).
- **Lingkup**
  - Seed kelas VII/VIII/IX, mapel IPA, tahun ajaran 2026/2027 [Asumsi].
  - Kuis seed dengan beberapa soal dan 4 opsi per soal.
  - Skala nilai kuis 0-100.
  - Perbaikan buat materi (form mapel/kelas, cek kepemilikan memakai `TeacherProfile.id`), edit/hapus materi, unggah dokumen materi, tautan video (KT-09).
  - Terjemahkan halaman yang masih hardcode Inggris.
  - Ganti teks bertema sekolah dasar.
  - Pasang guard di halaman materi guru dan siswa.
  - Perbaiki status 500 menjadi 401/403 di `/api/materials` dan `/api/student/materials` (G16). Selesai di `fix/api-foundation`.
- **ID kebutuhan**: FR-ADM-06, FR-GRU-02, FR-SIS-02, FR-UMM-01, FR-UMM-03.
- **Definisi selesai**
  - `npm run db:seed` menghasilkan kelas tingkat 7, 8, 9 saja.
  - Guru bisa membuat materi teks, dokumen, dan video, lalu siswa kelas tujuan melihatnya.
  - Mengganti bahasa mengubah teks di semua halaman.
  - Tidak ada teks "sekolah dasar" atau "elementary".

### M6. Pengujian Black Box

- **Lingkup**: menyusun skenario uji per ID kebutuhan, termasuk skenario negatif (kredensial salah, role tidak cocok, akses lintas role, kuis tanpa jawaban, tugas lewat deadline). Kemudian menjalankan dan mencatat hasilnya dalam tabel untuk Bab 4 skripsi.
- **ID kebutuhan**: semua FR-ADM, FR-GRU, FR-SIS, FR-ORT, FR-UMM.
- **Status**: skenario sudah dijalankan 16 Des 2026 (`docs/hasil-uji-black-box`): 79 skenario di Chrome dan Firefox, semuanya valid (UJ-50 valid penuh sejak `feat/batasi-jenis-berkas`). Hasilnya di [HASIL-UJI.md](HASIL-UJI.md). Uji manual di Edge (Windows) dan Chrome (Android) sesuai semua (17 Des 2026).
- **Definisi selesai**
  - Setiap ID kebutuhan punya minimal satu skenario positif.
  - Setiap form punya minimal satu skenario negatif.
  - Semua skenario lulus atau tercatat sebagai cacat dengan tindak lanjut.

---

## 10. Metrik Keberhasilan

| No | Metrik | Target | Cara ukur |
|---|---|---|---|
| K1 | Skenario Black Box Testing yang lulus | 100% skenario yang disusun di M6 [Usulan] | Tabel hasil uji |
| K2 | Kesesuaian nilai otomatis dengan rumus skripsi | 100% kasus uji perhitungan cocok, termasuk 0, 80 (8/10), dan 100 [Usulan] | Membandingkan nilai sistem dengan hitungan manual |
| K3 | Waktu dari klik kirim kuis sampai nilai tampil | Kurang dari 2 detik di lingkungan lokal [Usulan] | Tab Network di DevTools browser |
| K4 | Penyelesaian alur utama oleh keempat role | 4 dari 4 role menyelesaikan alur di Bagian 6 tanpa error [Usulan] | Uji manual dengan akun demo |
| K5 | Isolasi data per role | 0 kasus role membuka halaman atau data role lain, atau orang tua melihat siswa yang tidak terhubung [Usulan] | Skenario negatif M6 |
| K6 | Placeholder tersisa | 0 alert pengganti fitur dan 0 link ke route yang tidak ada [Usulan] | Pencarian `alert(` dan pengecekan link di navigasi |
| K7 | Cakupan terjemahan | Semua halaman berganti bahasa saat switcher ditekan [Usulan] | Uji manual setiap halaman dalam ID dan EN |

Metrik dampak di sekolah, seperti waktu rekap nilai guru atau tingkat ketepatan waktu pengumpulan, tidak dipakai karena skripsi tidak menyebut adanya uji coba di sekolah. [Asumsi]

---

## 11. Risiko, Asumsi, dan Pertanyaan Terbuka

### 11.1 Risiko dan mitigasi

| No | Risiko | Dampak | Mitigasi |
|---|---|---|---|
| R1 | Waktu pengerjaan tidak cukup untuk menutup semua gap sebelum sidang | Fitur inti skripsi tidak bisa didemokan | Kerjakan berurutan M1-M6. M1 dan M2 diprioritaskan karena paling banyak dibahas di skripsi |
| R2 | Perubahan schema bisa menghapus data | Data hilang | Perubahan schema lewat `prisma migrate` (sejak `fix/nfr-tersisa`), sehingga SQL-nya bisa diperiksa sebelum diterapkan. Data demo bisa diisi ulang lewat `npm run db:seed` |
| R3 | Isi skripsi (Bab 3/4, diagram, LRS) berbeda dengan kode akhir | Penguji menemukan ketidaksesuaian | Bekukan schema setelah M1-M4, lalu sesuaikan ERD/LRS dan kamus data. Tambahkan tabel jawaban siswa ke LRS |
| R4 | Role dan status akun disimpan di JWT selama 30 hari | Akun yang dinonaktifkan Admin masih bisa dipakai sampai token kedaluwarsa | **Ditangani** di `fix/sesi-isactive`: sesi maksimal 8 jam, `isActive` dan role dicek ke basis data setiap sesi dibaca |
| R5 | Pengumpulan ganda (tidak ada unique constraint di `Submission`) | Nilai ganda di rekap | **Ditangani**: unik (`studentId`, `quizId`) di `feat/validasi-kuis-server` (KT-04) dan unik (`studentId`, `assignmentId`) di `feat/pengumpulan-tugas-teks` (KT-06) |
| R6 | Unggah file butuh tempat penyimpanan | Fitur materi dan tugas berbentuk file tertunda | **Ditangani**: Supabase Storage, bucket `berkas` (KT-09 b). Kuota paket gratis 1 GB dan 50 MB per berkas. Bucket publik: berkas bisa dibuka siapa pun yang punya link-nya |
| R7 | Nilai tersimpan di dua tempat (`Submission.score` dan `Grade`) | Rekap siswa dan orang tua bisa tidak sinkron | **Ditangani**: `Grade` sumber rekap (KT-14 a); kuis (`feat/penilaian-otomatis-kuis`) dan tugas (`feat/penilaian-tugas`) menulis keduanya dalam satu transaksi, unik per siswa per tugas/kuis. |
| R8 | Celah akses (dashboard admin terbuka, status 500) | Skenario Black Box negatif gagal | **Ditangani**: dashboard admin dijaga `requireAdmin()` sejak `feat/redesign-ui` (B5), dan API membalas 401/403 sejak `fix/api-foundation` (B4, B14). UJ-73 s.d. UJ-77 lulus |

### 11.2 Asumsi

1. Satu siswa berada di satu kelas pada satu tahun ajaran, walaupun schema mengizinkan banyak kelas (relasi M:N). [Asumsi]
2. Satu orang tua bisa terhubung ke lebih dari satu anak, dan satu siswa bisa punya lebih dari satu akun orang tua. Ini sesuai schema `ParentStudent`. Diputuskan 12 Des 2026 (KT-23 a).
3. Akun dibuat oleh Admin. Tidak ada pendaftaran mandiri. [Asumsi]
4. Satu mapel per kelas diampu paling banyak satu guru (`Subject.teacherId`); guru pengampu boleh kosong (KT-27 a, diputuskan 13 Des 2026).
5. Mata pelajaran yang dimuat di sistem diawali dengan IPA, sesuai nama produk. Mapel lain dapat ditambah Admin. [Asumsi]
6. Sistem dijalankan dan diuji di lingkungan lokal atau server sekolah. Lokasi hosting produksi tidak disebut skripsi. [Asumsi]
7. Bahasa default antarmuka Bahasa Indonesia sejak `feat/redesign-ui` (mengikuti DESIGN.md), dan pilihan pengguna tersimpan di browser. Diputuskan 16 Des 2026 (KT-11 a).

### 11.3 Pertanyaan terbuka

Daftar lengkap dan acuan resmi ada di SRS Lampiran A (KT-01 s.d. KT-29). Tabel ini memuat keputusan yang paling berdampak ke PRD, dengan ID, opsi, dan huruf opsi yang sama. KT-16 s.d. KT-29 (masa sesi, target kinerja, penempatan kelas, isian tugas BOTH, batas waktu kuis, perubahan kuis, pendaftaran akun, relasi orang tua-siswa, lampiran tugas, perubahan tugas, hapus data induk, isian mata pelajaran, aturan form dan hapus akun, aturan tautan orang tua-anak) hanya dirinci di SRS. KT-18 a dan KT-22 a diputuskan 14 Des 2026 dan diterapkan di `feat/admin-akun`; KT-29 a dan b diputuskan di hari yang sama dan diterapkan di `feat/admin-tautan-orang-tua`. Kolom terakhir menunjukkan bagian PRD yang terdampak.

| ID | Topik | Opsi | Rekomendasi sementara [Usulan] | Terdampak di PRD |
|---|---|---|---|---|
| KT-01 | Tipe soal `TRUE_FALSE` dan `SHORT_ANSWER` di enum `QuestionType`. Skripsi hanya membahas pilihan ganda satu kunci | a) Hapus `TRUE_FALSE` dan `SHORT_ANSWER`. b) Pertahankan `TRUE_FALSE` sebagai pilihan ganda 2 opsi (dinilai algoritma yang sama) dan tambahkan penjelasan ke skripsi. c) Pertahankan `SHORT_ANSWER` dengan penilaian manual dan tambahkan penjelasan ke skripsi | a), paling aman terhadap skripsi | G12, M1 **Diputuskan 9 Des 2026: a)** |
| KT-02 | Skala nilai kuis: seed lama memakai `maxScore = 50` dan `Question.score = 10` (bobot), sedangkan rumus skripsi menghasilkan 0-100 tanpa bobot | a) `maxScore` tetap 100, `Question.score` diabaikan/dihapus. b) Pakai bobot dan ubah rumus di skripsi | a), agar sesuai Bab 3.3 | G13, M1, M5 **Diputuskan 9 Des 2026: a)** |
| KT-03 | Pembulatan nilai. `Submission.score` bertipe `Int`, sedangkan rumus dapat menghasilkan pecahan (mis. 2/3 x 100) | a) Bulatkan ke bilangan bulat terdekat. b) Ubah ke Float/Decimal 2 desimal | a) untuk `Submission.score`, 2 desimal untuk `Grade.percentage` | M1, K2 **Diputuskan 9 Des 2026: a)** |
| KT-04 | Pengerjaan ulang kuis | a) Satu kali. b) Boleh ulang, nilai tertinggi. c) Boleh ulang, nilai terakhir. d) Diatur guru per kuis | a), paling sederhana dan mudah diuji | M1, R5 **Diputuskan 9 Des 2026: a)** |
| KT-05 | Pengumpulan tugas setelah deadline | a) Diterima dan ditandai terlambat (`isLate`). b) Ditolak. c) Diatur guru per tugas. d) Diterima dengan pengurangan nilai | a), memakai field yang sudah ada dan tetap memberi informasi ke orang tua | US-GRU-04, 6.2, M3 **Diputuskan 10 Des 2026: a)** |
| KT-06 | Pengumpulan ulang tugas | a) Boleh menimpa sebelum dinilai. b) Hanya satu kali | a) | M3, R5 **Diputuskan 10 Des 2026: a)** |
| KT-07 | Tingkat kelas dan relasi siswa-kelas. Seed kini VII-IX (dulu 1-6) dengan relasi M:N, skripsi VII-IX | a) Validasi `gradeLevel` ∈ {7, 8, 9}. b) Enum `GradeLevel`. Untuk relasi: pertahankan M:N atau ubah ke N:1 | a), pertahankan M:N dengan aturan satu kelas aktif per siswa | US-ADM-06, M5, Asumsi 1 **Diputuskan 9 Des 2026: a)** |
| KT-08 | Model mata pelajaran. `Subject` terikat ke satu kelas, sehingga IPA di tiga tingkat menjadi tiga record | a) Pertahankan (mapel = mapel per kelas). b) Pisah master `Subject` dan tabel pengampu `ClassSubject` | a), jelaskan di kamus data | M4, Asumsi 4 **Diputuskan 9 Des 2026: a)** |
| KT-09 | Penyimpanan berkas dan batas unggah | a) Folder lokal server (`public/uploads`). b) Layanan penyimpanan objek. c) Video hanya via tautan | a) untuk dokumen, c) untuk video | 7.2, M3, M5, R6 **Diputuskan 11 Des 2026: b)**. **14 Des 2026: c) untuk video**: video materi lewat tautan saja, dokumen materi lewat unggah berkas, gambar materi diunggah dan tampil langsung. **16 Des 2026:** jenis berkas dibatasi ke PDF, DOC/DOCX, PPT/PPTX, JPG/PNG |
| KT-10 | Tipe materi `IMAGE` dan "refleksi materi" (tidak disebut skripsi) | a) Hapus. b) Pertahankan dan sebut di skripsi | a) untuk refleksi materi. `IMAGE` boleh dipertahankan sebagai dokumen | M5 **Diputuskan 9 Des 2026: a)** |
| KT-11 | Bahasa default. Dulu kode default `en`, sekolah berbahasa Indonesia | a) Default `id`. b) Default `en` | a) **Diputuskan 16 Des 2026**, diterapkan sejak `feat/redesign-ui` | Asumsi 7, M5 |
| KT-12 | Atribut profil (NIP, NIS/NISN, telepon). Profil hanya berisi `userId` | a) Tambah atribut. b) Biarkan | b) **Diputuskan 14 Des 2026: b)** ERD skripsi tidak memuatnya | M4 |
| KT-13 | KKM (`passingScore`) dan nilai huruf (`gradeLetter`). Tidak dibahas skripsi | a) Hapus dari tampilan. b) Pakai ketentuan resmi sekolah (perlu data dari sekolah) | a), kecuali sekolah memberikan ketentuan | 7.2 (nilai huruf), M5 **Diputuskan 9 Des 2026: KKM per mapel, sementara 75 untuk semua mapel sampai ada angka resmi sekolah; nilai huruf tidak dipakai** |
| KT-14 | Sumber kebenaran nilai: `Submission.score` dan `Grade` | a) `Grade` untuk rekap, `Submission` untuk detail. b) Hapus `Grade`, rekap dari `Submission` | a) | M1, M3, R7 **Diputuskan 9 Des 2026: a)** |
| KT-15 | Halaman `/admin/analytics` (tautan sudah dihapus di `feat/redesign-ui`, tidak ada di skripsi) | a) Hapus tautan. b) Ganti dengan angka ringkas di dashboard admin | b), diputuskan dan diterapkan 14 Des 2026 di langkah 23 (`feat/admin-statistik`) | 7.2, M4, K6 |

---

## 12. Akun Demo dan Cara Menjalankan

### 12.1 Akun demo (dari `src/lib/seed.ts`)

Semua akun memakai password **`demo123`**. Di form login, pilih role yang sesuai dengan akun. Login ditolak bila role tidak cocok.

| Role | Email | Jumlah |
|---|---|---|
| Admin | `admin@school.com` | 1 |
| Guru | `teacher1@school.com` s.d. `teacher10@school.com` | 10 |
| Siswa | `student1@school.com` s.d. `student10@school.com` | 10 |
| Orang Tua | `parent1@school.com` s.d. `parent10@school.com` | 10 |

Relasi seed: kelas VII-A berisi `student1` s.d. `student4`, VIII-A berisi `student5` s.d. `student7`, IX-A berisi `student8` s.d. `student10`. Setiap guru mengampu satu mapel di ketiga kelas; `teacher1` mengampu IPA dan memegang sebagian besar materi, tugas, dan kuis demo, `teacher2` Matematika. `parentN` terhubung ke `studentN`, dan `parent1` juga terhubung ke `student8` untuk menguji orang tua dengan dua anak (KT-23).

### 12.2 Cara menjalankan (lingkungan lokal)

Prasyarat: Node.js, npm, Docker. File `.env` berisi `DATABASE_URL` (PostgreSQL di `localhost:5433`), `NEXTAUTH_URL`, dan `NEXTAUTH_SECRET`.

```bash
# 1. Jalankan PostgreSQL 16 (container elearning-postgres, port host 5433)
docker compose up -d

# 2. Pasang dependensi (otomatis menjalankan prisma generate)
npm install

# 3. Terapkan schema ke basis data
npm run db:deploy

# 4. Isi data demo (menghapus semua data lalu mengisi ulang)
npm run db:seed

# 5. Jalankan aplikasi
npm run dev
```

Aplikasi terbuka di `http://localhost:3000`, lalu diarahkan ke `/auth/login`.
