# Hasil Pengujian EduFun Portal

Bahan untuk Bab 4 skripsi. Skenario dan hasil yang diharapkan diambil dari [SRS.md](SRS.md) bagian 8. Kolom Hasil yang Didapat dan Kesimpulan diisi dari pengujian yang benar-benar dijalankan pada 16 Desember 2026.

## 1. Ringkasan

| Kelompok | Skenario | Positif | Negatif | Valid | Tidak valid |
|---|---|---|---|---|---|
| Admin | 17 | 9 | 8 | 17 | 0 |
| Guru | 25 | 12 | 13 | 25 | 0 |
| Siswa | 17 | 8 | 9 | 17 | 0 |
| Orang tua | 7 | 5 | 2 | 7 | 0 |
| Umum | 13 | 5 | 8 | 13 | 0 |
| **Jumlah** | **79** | **39** | **40** | **79** | **0** |

- Semua skenario dijalankan dua kali, di Chrome dan di Firefox, dengan kesimpulan yang sama.
- Semua target kecepatan tercapai (bagian 4).
- Uji manual 12 langkah di Edge (Windows) dan Chrome (Android) sesuai semua (bagian 6).

## 2. Cara dan lingkungan pengujian

Metode yang dipakai adalah Black Box Testing: setiap fungsi diuji lewat masukan dan keluarannya, tanpa melihat kode di dalamnya. Skenario positif memakai data yang benar. Skenario negatif memakai data salah, data kosong, atau akun yang tidak berhak.

Browser dijalankan oleh skrip yang mengetik, mengeklik, dan mengunggah berkas seperti pengguna, lalu membaca pesan di layar dan data yang tersimpan di basis data. Skenario yang tidak bisa dilakukan dari tampilan, misalnya mengirim nilai palsu, diuji dengan mengirim permintaan langsung ke API memakai sesi akun tersebut.

| Bagian | Keterangan |
|---|---|
| Aplikasi | Build produksi (`npm run build` dan `npm start`) dari `master` commit `2a125d3` ditambah `feat/hapus-nama-sekolah`. Kecepatan di bagian 4 diukur sebelumnya, pada commit `1011774` |
| Komputer | AMD Ryzen 5 5500U, RAM 18 GB, Ubuntu 26.04 |
| Perangkat lunak | Node.js 26, PostgreSQL 16 |
| Browser | Google Chrome 154 dan Mozilla Firefox 161, lebar layar 1366 x 768 |
| Data | Basis data khusus uji berisi data demo (`npm run db:seed`), diisi ulang sebelum setiap putaran |
| Akun | `admin@school.com`, `teacher1@school.com`, `student1@school.com`, `parent1@school.com`, dan akun demo lain, kata sandi `demo123` |

Arti kesimpulan:

- **Valid**: hasil yang didapat sesuai dengan hasil yang diharapkan.
- **Tidak valid**: hasil yang didapat berbeda dari hasil yang diharapkan.

## 3. Hasil pengujian black box

Jenis P berarti skenario positif, N berarti skenario negatif. Kolom Bukti berisi tangkapan layar dari Chrome. "Respons API" berarti hasilnya berupa jawaban server dan isi basis data, jadi tidak ada tampilan yang bisa difoto.

### 3.1 Admin

| ID Uji | Kebutuhan | Jenis | Skenario | Input | Hasil yang Diharapkan | Hasil yang Didapat | Kesimpulan | Bukti |
|---|---|---|---|---|---|---|---|---|
| UJ-01 | FR-ADM-01 | P | Login admin dengan data benar | Role Admin, `admin@school.com`, `demo123` | Masuk ke `/dashboard/admin` | Masuk dan diarahkan ke /dashboard/admin. | Valid | [01](bukti-uji/UJ-01.jpg) |
| UJ-02 | FR-ADM-01 | N | Login admin dengan password salah | Role Admin, `admin@school.com`, `salah123` | Pesan galat login; tetap di halaman login | Ditolak dengan pesan "Email, kata sandi, atau peran tidak cocok. Periksa lalu coba lagi." dan tetap di halaman masuk. | Valid | [02](bukti-uji/UJ-02.jpg) |
| UJ-03 | FR-ADM-01 | N | Role yang dipilih tidak sesuai akun | Role Guru, `admin@school.com`, `demo123` | Pesan galat login; tidak masuk | Ditolak dengan pesan "Email, kata sandi, atau peran tidak cocok. Periksa lalu coba lagi." dan tetap di halaman masuk. | Valid | [03](bukti-uji/UJ-03.jpg) |
| UJ-04 | FR-ADM-01 | N | Field kosong | Email dan password kosong | Form tidak terkirim; pesan field wajib | Form tidak terkirim; browser menandai isian wajib ("Please fill out this field."). Teks peringatan ini dibuat browser dan mengikuti bahasa browser. | Valid | [04](bukti-uji/UJ-04.jpg) |
| UJ-05 | FR-ADM-02 | P | Tambah data guru | Nama "Guru IPA", email baru, password | Guru tersimpan, tampil di daftar, dapat login | Tersimpan dengan pesan "Akun Guru IPA sudah dibuat", tampil di daftar, dan langsung bisa masuk ke /dashboard/teacher. | Valid | [05](bukti-uji/UJ-05.jpg) |
| UJ-06 | FR-ADM-02 | N | Tambah guru dengan email terdaftar | Email `teacher1@school.com` | Pesan "Email sudah terdaftar"; data tidak tersimpan | Ditolak dengan pesan "Email teacher1@school.com sudah terdaftar. Pakai email lain."; jumlah akun tetap 32. | Valid | [06](bukti-uji/UJ-06.jpg) |
| UJ-07 | FR-ADM-02 | P | Ubah nama dan nonaktifkan guru | Ubah nama, status nonaktif | Perubahan tersimpan; guru tidak dapat login | Nama baru tersimpan, akun pindah ke kelompok Akun nonaktif, dan login akun itu ditolak. | Valid | [07](bukti-uji/UJ-07.jpg) |
| UJ-08 | FR-ADM-03 | P | Tambah siswa dan tempatkan di kelas | Nama, email baru, kelas VII-A | Siswa tersimpan; tampil di kelas VII-A; saat login hanya melihat konten VII-A | Tersimpan di VII-A; setelah masuk hanya melihat 5 materi dan 3 tugas VII-A. | Valid | [08](bukti-uji/UJ-08.jpg) |
| UJ-09 | FR-ADM-03 | N | Tambah siswa tanpa kelas | Kelas tidak dipilih | Pesan "Kelas wajib dipilih" (KT-18 a); data tidak tersimpan | Ditolak dengan pesan "Kelas wajib dipilih."; tidak tersimpan. | Valid | [09](bukti-uji/UJ-09.jpg) |
| UJ-10 | FR-ADM-03 | P | Pindah kelas siswa | Siswa VII-A dipindah ke VII-B | Siswa melihat materi/tugas VII-B, tidak lagi VII-A | Sesi siswa yang sama langsung melihat materi dan tugas VII-B; materi dan tugas VII-A tidak tampil lagi. | Valid | [10-form](bukti-uji/UJ-10-form.jpg), [10](bukti-uji/UJ-10.jpg) |
| UJ-11 | FR-ADM-04 | P | Tambah orang tua dan hubungkan ke siswa | Data orang tua baru, pilih `student1` | Tautan tersimpan; orang tua melihat `student1` setelah login | Akun dan tautan tersimpan; setelah masuk orang tua melihat Muhammad Rafi Alfarizi (student1). | Valid | [11](bukti-uji/UJ-11.jpg) |
| UJ-12 | FR-ADM-04 | N | Hubungkan pasangan yang sama dua kali | `parent1` - `student1` (sudah terhubung) | Pesan "Sudah terhubung"; tidak ada tautan ganda | Di form siswa itu tertulis "Muhammad Rafi Alfarizi (sudah terhubung)" dan tidak bisa dipilih; bila tetap dikirim, server menjawab 409 "Sudah terhubung" dan tautan tetap satu. | Valid | [12](bukti-uji/UJ-12.jpg) |
| UJ-13 | FR-ADM-04 | P | Putus hubungan orang tua-siswa | Hapus tautan `parent1` - `student1` | Orang tua tidak lagi melihat data `student1` | Tautan terhapus; dasbor parent1 tidak lagi menampilkan student1 dan API nilainya menjawab 403. Tautan dipasang lagi setelah uji. | Valid | [13](bukti-uji/UJ-13.jpg) |
| UJ-14 | FR-ADM-05 | P | Tambah mata pelajaran | Nama "IPA", kelas VII-A, guru `teacher1` | Mapel tersimpan; muncul di pilihan mapel `teacher1` | Mapel Prakarya tersimpan di VII-A dan langsung muncul di pilihan mapel teacher1 ("Prakarya (VII-A)"). IPA sudah ada di VII-A pada data demo, jadi diuji dengan Prakarya. | Valid | [14](bukti-uji/UJ-14.jpg) |
| UJ-15 | FR-ADM-05 | N | Tambah mapel tanpa nama | Nama kosong | Pesan field wajib; tidak tersimpan | Ditolak dengan pesan "Isi nama mata pelajaran."; tidak tersimpan. | Valid | [15](bukti-uji/UJ-15.jpg) |
| UJ-16 | FR-ADM-06 | P | Tambah kelas tingkat VIII | Nama "VIII-A", tingkat VIII, tahun 2026/2027 | Kelas tersimpan dengan `gradeLevel = 8` | Kelas VIII-B tersimpan dengan gradeLevel = 8. Data demo sudah memakai nama VIII-A untuk tahun itu, jadi diuji dengan VIII-B. | Valid | [16](bukti-uji/UJ-16.jpg) |
| UJ-17 | FR-ADM-06 | N | Tambah kelas dengan tingkat di luar VII-IX | Kirim `gradeLevel = 6` ke API | Ditolak 400; kelas tidak tersimpan | API menjawab 400 ("Grade level must be 7, 8, or 9"); kelas tidak tersimpan. | Valid | Respons API |

### 3.2 Guru

| ID Uji | Kebutuhan | Jenis | Skenario | Input | Hasil yang Diharapkan | Hasil yang Didapat | Kesimpulan | Bukti |
|---|---|---|---|---|---|---|---|---|
| UJ-18 | FR-GRU-01 | P | Login guru dengan data benar | Role Guru, `teacher1@school.com`, `demo123` | Masuk ke `/dashboard/teacher` | Masuk dan diarahkan ke /dashboard/teacher. | Valid | [18](bukti-uji/UJ-18.jpg) |
| UJ-19 | FR-GRU-01 | N | Login dengan email tidak terdaftar | `tidakada@school.com`, `demo123` | Pesan galat login | Ditolak dengan pesan "Email, kata sandi, atau peran tidak cocok. Periksa lalu coba lagi." dan tetap di halaman masuk. | Valid | [19](bukti-uji/UJ-19.jpg) |
| UJ-20 | FR-GRU-02 | P | Unggah materi PDF berstatus Terbit | Judul, mapel IPA VII-A, berkas PDF, status Terbit | Materi tersimpan; tampil di halaman materi siswa VII-A | PDF terunggah, materi tersimpan berstatus Terbit, dan tampil di halaman materi student1 (VII-A). | Valid | [20-form](bukti-uji/UJ-20-form.jpg), [20](bukti-uji/UJ-20.jpg) |
| UJ-21 | FR-GRU-02 | P | Tambah materi video | Judul, jenis Video, URL video | Siswa dapat memutar/membuka video | Pemutar YouTube tampil di dialog materi siswa dan videonya berputar. | Valid | [21](bukti-uji/UJ-21.jpg) |
| UJ-22 | FR-GRU-02 | N | Tambah materi tanpa judul | Judul kosong | Pesan field wajib; tidak tersimpan | Ditolak dengan pesan "Judul wajib diisi."; tidak tersimpan. | Valid | [22](bukti-uji/UJ-22.jpg) |
| UJ-23 | FR-GRU-02 | N | Materi untuk mapel yang tidak diampu | `subjectId` milik guru lain | Ditolak 403 | API menjawab 403; materi tidak tersimpan. | Valid | Respons API |
| UJ-24 | FR-GRU-02 | P | Ubah dan hapus materi | Ubah judul; lalu hapus | Judul berubah; setelah dihapus tidak tampil di guru maupun siswa | Judul baru langsung tampil di siswa; setelah dihapus materi hilang dari halaman guru dan siswa. | Valid | [24](bukti-uji/UJ-24.jpg) |
| UJ-25 | FR-GRU-02 | P | Materi Draf tidak tampil ke siswa | Materi status Draf | Tidak tampil di halaman materi siswa | Materi Draf tampil di halaman guru dan tidak tampil di halaman materi siswa. | Valid | [25](bukti-uji/UJ-25.jpg) |
| UJ-26 | FR-GRU-03 | P | Buat tugas | Judul, deskripsi, mapel, kelas VII-A, deadline besok, jenis Teks | Tugas tampil di daftar guru dan siswa VII-A | Tugas tersimpan dan tampil di daftar guru serta di halaman tugas student1 (VII-A). | Valid | [26-form](bukti-uji/UJ-26-form.jpg), [26](bukti-uji/UJ-26.jpg) |
| UJ-27 | FR-GRU-03 | N | Buat tugas untuk kelas yang tidak diampu | `classId` kelas lain | Ditolak 403 | API menjawab 403; tugas tidak tersimpan. | Valid | Respons API |
| UJ-28 | FR-GRU-03 | N | Buat tugas tanpa judul | Judul kosong | Ditolak 400 dengan pesan | Form menampilkan "Isi judul tugas."; API menjawab 400; tidak tersimpan. | Valid | [28](bukti-uji/UJ-28.jpg) |
| UJ-29 | FR-GRU-04 | N | Deadline di masa lalu | Deadline kemarin | Pesan "Deadline harus setelah waktu sekarang" | Ditolak dengan pesan "Tenggat harus setelah waktu sekarang."; tidak tersimpan. | Valid | [29](bukti-uji/UJ-29.jpg) |
| UJ-30 | FR-GRU-04 | P | Ubah deadline | Deadline dimundurkan 2 hari | Siswa melihat deadline baru dan sisa waktu baru | Di halaman siswa sisa waktu berubah dari "Sisa 23 jam" menjadi "Sisa 3 hari". | Valid | [30](bukti-uji/UJ-30.jpg) |
| UJ-31 | FR-GRU-05 | P | Buat kuis pilihan ganda | 10 soal, masing-masing 4 opsi dan 1 kunci, kelas VII-A | Kuis tersimpan dengan 10 soal; tampil di siswa VII-A | Kuis tersimpan dengan 10 soal dan tampil di halaman kuis student1 (VII-A). | Valid | [31](bukti-uji/UJ-31.jpg) |
| UJ-32 | FR-GRU-05 | N | Simpan kuis tanpa soal | Kirim langsung ke POST `/api/quizzes` dengan `questions: []` | Ditolak 400 dengan pesan "Minimal satu soal"; kuis tidak tersimpan | API menjawab 400 ("A quiz needs at least one question"); form menampilkan "Tambahkan minimal satu soal."; kuis tidak tersimpan. Guru melihat pesan form yang berbahasa Indonesia; pesan API tetap berbahasa Inggris. | Valid | [32](bukti-uji/UJ-32.jpg) |
| UJ-33 | FR-GRU-05 | N | Soal dengan kurang dari 2 opsi | 1 opsi saja | Ditolak dengan pesan | API menjawab 400 (Each question needs at least 2 options); kuis tidak tersimpan. | Valid | Respons API |
| UJ-34 | FR-GRU-05 | P | Ubah dan hapus kuis yang belum dikerjakan | Ubah judul; hapus | Perubahan tersimpan; kuis terhapus dari daftar siswa | Judul baru tampil di guru dan siswa; setelah dihapus kuis hilang dari daftar siswa. | Valid | [34](bukti-uji/UJ-34.jpg) |
| UJ-35 | FR-GRU-06 | N | Soal tanpa kunci jawaban | Kirim soal dengan semua `isCorrect = false` ke API | Ditolak 400 | API menjawab 400 (Each question needs exactly one correct option); kuis tidak tersimpan. | Valid | Respons API |
| UJ-36 | FR-GRU-06 | N | Soal dengan dua kunci | Kirim dua `isCorrect = true` ke API | Ditolak 400 | API menjawab 400 (Each question needs exactly one correct option); kuis tidak tersimpan. | Valid | Respons API |
| UJ-37 | FR-GRU-06 | P | Kunci tidak bocor ke siswa | Siswa memanggil GET `/api/quizzes` | Respons tidak mengandung `isCorrect` | Respons 3 kuis tidak memuat isCorrect. | Valid | Respons API |
| UJ-38 | FR-GRU-07 | P | Lihat hasil kuis | Kuis dikerjakan 3 siswa | Tabel 3 siswa dengan jumlah benar, total soal, nilai, waktu; siswa lain berstatus "Belum mengerjakan" | Tampil 3 siswa dengan jumlah benar (8, 10, dan 0 dari 10), nilai, dan waktu kirim; Nabila Azzahra berstatus Belum mengerjakan. | Valid | [38](bukti-uji/UJ-38.jpg) |
| UJ-39 | FR-GRU-07 | N | Lihat hasil kuis milik guru lain | `teacher2` membuka hasil kuis `teacher1` | Ditolak 403 | API menjawab 403; halaman hasil menampilkan "Halaman tidak ditemukan" tanpa data siswa. | Valid | [39](bukti-uji/UJ-39.jpg) |
| UJ-40 | FR-GRU-08 | P | Nilai tugas dan beri umpan balik | Nilai 85, umpan balik "Bagus, lengkapi kesimpulan" | Tersimpan; siswa dan orang tua melihat nilai 85 dan umpan balik | Tersimpan; student1 dan parent1 melihat nilai 85 dan umpan balik "Bagus, lengkapi kesimpulan". | Valid | [40-orang-tua](bukti-uji/UJ-40-orang-tua.jpg), [40](bukti-uji/UJ-40.jpg) |
| UJ-41 | FR-GRU-08 | N | Nilai melebihi nilai maksimum | Nilai 150 (maxScore 100) | Ditolak dengan pesan rentang nilai | Ditolak dengan pesan "Nilai harus bilangan bulat 0 sampai 100."; API menjawab 400; nilai tidak tersimpan. | Valid | [41](bukti-uji/UJ-41.jpg) |
| UJ-42 | FR-GRU-08 | N | Nilai negatif | Nilai -5 | Ditolak dengan pesan rentang nilai | Ditolak dengan pesan "Nilai harus bilangan bulat 0 sampai 100."; API menjawab 400; nilai tidak tersimpan. | Valid | [42](bukti-uji/UJ-42.jpg) |

### 3.3 Siswa

| ID Uji | Kebutuhan | Jenis | Skenario | Input | Hasil yang Diharapkan | Hasil yang Didapat | Kesimpulan | Bukti |
|---|---|---|---|---|---|---|---|---|
| UJ-43 | FR-SIS-01 | P | Login siswa dengan data benar | Role Siswa, `student1@school.com`, `demo123` | Masuk ke `/dashboard/student` | Masuk dan diarahkan ke /dashboard/student. | Valid | [43](bukti-uji/UJ-43.jpg) |
| UJ-44 | FR-SIS-01 | N | Login akun siswa nonaktif | Akun yang dinonaktifkan admin | Pesan galat login | Akun student10 dinonaktifkan admin; login ditolak dengan pesan "Email, kata sandi, atau peran tidak cocok. Periksa lalu coba lagi.". | Valid | [44](bukti-uji/UJ-44.jpg) |
| UJ-45 | FR-SIS-02 | P | Lihat dan buka materi | Siswa VII-A membuka halaman materi | Hanya materi Terbit VII-A tampil; teks terbaca; PDF terbuka; video terputar | Hanya 7 materi Terbit VII-A yang tampil; isi teks terbaca, tombol Buka dokumen membuka PDF (200, application/pdf), video diputar di dialog (lihat UJ-21). | Valid | [45](bukti-uji/UJ-45.jpg) |
| UJ-46 | FR-SIS-02 | N | Akses materi kelas lain | Siswa VII-A meminta materi VII-B lewat API | Materi VII-B tidak dikembalikan | Parameter kelas lain diabaikan: materi VII-B tidak dikembalikan. API materi milik guru menjawab 403. | Valid | Respons API |
| UJ-47 | FR-SIS-03 | P | Lihat daftar tugas | Siswa VII-A membuka halaman tugas | Tugas VII-A tampil dengan deadline, sisa waktu, status | 4 tugas VII-A tampil dengan tenggat, sisa waktu, dan status, dikelompokkan Perlu dikerjakan dan Sudah dikumpulkan. | Valid | [47](bukti-uji/UJ-47.jpg) |
| UJ-48 | FR-SIS-04 | P | Kumpulkan tugas sebelum deadline | Jawaban teks pada tugas jenis Teks | Tersimpan; status "Sudah dikumpulkan"; `isLate = false` | Jawaban tersimpan dengan pesan "Jawaban terkirim.", tugas pindah ke Sudah dikumpulkan, isLate = false. | Valid | [48](bukti-uji/UJ-48.jpg) |
| UJ-49 | FR-SIS-04 | N | Kumpulkan tugas kosong | Teks kosong dan tanpa berkas | Pesan "Jawaban wajib diisi"; tidak tersimpan | Ditolak dengan pesan "Tulis jawaban sebelum mengumpulkan."; tidak tersimpan. | Valid | [49](bukti-uji/UJ-49.jpg) |
| UJ-50 | FR-SIS-04 | N | Unggah berkas tidak diizinkan | Berkas `.exe` atau melebihi batas ukuran | Ditolak dengan pesan tipe/ukuran | Berkas .exe ditolak dengan pesan "Jenis berkas ini tidak diterima. Pilih berkas PDF, Word, PowerPoint, JPG, atau PNG.", juga oleh API (400). Berkas PDF 51 MB ditolak dengan pesan "Berkas ini lebih besar dari 50 MB, jadi tidak bisa disimpan. Perkecil berkasnya atau pilih berkas lain.". Keduanya tidak tersimpan. Berkas PDF yang diizinkan diterima. | Valid | [50-jenis](bukti-uji/UJ-50-jenis.jpg), [50-ukuran](bukti-uji/UJ-50-ukuran.jpg) |
| UJ-51 | FR-SIS-04 | N | Kumpulkan setelah deadline | Jawaban pada tugas yang deadline-nya lewat | Sesuai KT-05: diterima, `isLate = true`, ditandai "Terlambat" di siswa, guru, orang tua | Diterima dengan isLate = true (KT-05) dan ditandai "Terlambat" di halaman siswa, guru, dan orang tua. | Valid | [51](bukti-uji/UJ-51.jpg) |
| UJ-52 | FR-SIS-05 | P | Kerjakan kuis | Mulai kuis, pilih jawaban, navigasi soal | Soal tampil berurutan; pilihan tersimpan saat berpindah soal; satu pilihan per soal | Soal tampil berurutan 1 sampai 10, pilihan soal 1 tetap ada setelah berpindah soal, dan hanya satu pilihan per soal. | Valid | [52-soal](bukti-uji/UJ-52-soal.jpg), [52](bukti-uji/UJ-52.jpg) |
| UJ-53 | FR-SIS-05 | N | Mengerjakan ulang kuis yang sudah dikirim | Klik mulai pada kuis yang sudah dikerjakan | Sesuai KT-04: tombol mulai tidak tersedia; API mengembalikan 409 | Kuis pindah ke Sudah dikerjakan tanpa tombol mulai; API menjawab 409. | Valid | [53](bukti-uji/UJ-53.jpg) |
| UJ-54 | FR-SIS-06 | P | Kirim jawaban lengkap | Semua 10 soal dijawab | Jawaban per soal, `Submission`, `Grade` tersimpan | Submission (nilai 80), Grade (80), dan 10 baris jawaban per soal tersimpan. | Valid | [54](bukti-uji/UJ-54.jpg) |
| UJ-55 | FR-SIS-06 | N | Kirim kuis tanpa menjawab satu soal pun | Klik kirim tanpa pilihan, konfirmasi "Ya" | Muncul konfirmasi soal kosong; setelah dikonfirmasi nilai 0 tersimpan | Muncul konfirmasi "10 soal belum dijawab dan akan dihitung salah"; setelah dikonfirmasi nilai 0 tersimpan. | Valid | [55](bukti-uji/UJ-55.jpg) |
| UJ-56 | FR-SIS-06 | N | Klik kirim dua kali cepat | Dua permintaan submit bersamaan | Hanya satu `Submission` tersimpan | Dua kiriman bersamaan dijawab 201 dan 409; hanya satu Submission dan satu Grade tersimpan. | Valid | Respons API |
| UJ-57 | FR-SIS-07 | P | Nilai tampil langsung | 8 jawaban benar dari 10 soal | Tampil "8 dari 10 benar, nilai 80" tepat setelah kirim | Langsung setelah kirim tampil "8 dari 10 soal benar" dengan nilai 80. | Valid | [57](bukti-uji/UJ-57.jpg) |
| UJ-58 | FR-SIS-08 | P | Lihat rekap nilai | Siswa dengan nilai tugas dan kuis | Tampil semua nilai per mapel dan rata-rata yang benar | 3 nilai tugas dan kuis tampil per mapel; rata-rata 83,33 sama dengan hitungan dari basis data. | Valid | [58](bukti-uji/UJ-58.jpg) |
| UJ-59 | FR-SIS-08 | N | Lihat nilai siswa lain | Siswa memanggil API nilai dengan id siswa lain | Hanya nilai milik sendiri yang dikembalikan / 403 | Parameter siswa lain diabaikan: hanya 3 nilai milik sendiri yang dikembalikan. | Valid | Respons API |

### 3.4 Orang tua

| ID Uji | Kebutuhan | Jenis | Skenario | Input | Hasil yang Diharapkan | Hasil yang Didapat | Kesimpulan | Bukti |
|---|---|---|---|---|---|---|---|---|
| UJ-60 | FR-ORT-01 | P | Login orang tua | Role Orang Tua, `parent1@school.com`, `demo123` | Masuk ke `/dashboard/parent` (bukan 404) | Masuk dan diarahkan ke /dashboard/parent. | Valid | [60](bukti-uji/UJ-60.jpg) |
| UJ-61 | FR-ORT-01 | N | Login orang tua dengan password salah | `parent1@school.com`, `salah` | Pesan galat login | Ditolak dengan pesan "Email, kata sandi, atau peran tidak cocok. Periksa lalu coba lagi." dan tetap di halaman masuk. | Valid | [61](bukti-uji/UJ-61.jpg) |
| UJ-62 | FR-ORT-02 | P | Lihat perkembangan anak | `parent1` memilih `student1` | Tampil kelas, ringkasan kuis, rata-rata nilai `student1` | Tampil kelas VII-A, jumlah kuis yang sudah dikerjakan, dan rata-rata nilai 83,33. | Valid | [62](bukti-uji/UJ-62.jpg) |
| UJ-63 | FR-ORT-02 | N | Akses data siswa yang bukan anaknya | `parent1` membuka URL/API dengan id `student2` | Ditolak 403 | Ketiga API menjawab 403; halaman menampilkan "Siswa ini tidak terhubung ke akun Anda.". | Valid | [63](bukti-uji/UJ-63.jpg) |
| UJ-64 | FR-ORT-02 | P | Orang tua tanpa anak terhubung | Akun orang tua tanpa tautan | Pesan "Belum ada anak terhubung, hubungi admin" | Tampil pesan "Belum ada anak terhubung, hubungi admin.". | Valid | [64](bukti-uji/UJ-64.jpg) |
| UJ-65 | FR-ORT-03 | P | Pantau ketuntasan tugas | `student1` mengumpulkan 3 dari 4 tugas | Tampil ketuntasan 75%; 1 tugas berstatus belum dikumpulkan | Tampil "3 dari 4 tugas sudah dikumpulkan, ketuntasan 75%"; satu tugas di kelompok Belum dikumpulkan. | Valid | [65](bukti-uji/UJ-65.jpg) |
| UJ-66 | FR-ORT-04 | P | Lihat nilai anak | `student1` memiliki nilai tugas dan kuis | Nilai dan umpan balik sama dengan yang dilihat `student1` | 3 nilai dan rata-rata 83,33 sama dengan yang dilihat student1; umpan balik guru ikut tampil. | Valid | [66](bukti-uji/UJ-66.jpg) |

### 3.5 Umum (bahasa, penilaian otomatis, hak akses, logout)

| ID Uji | Kebutuhan | Jenis | Skenario | Input | Hasil yang Diharapkan | Hasil yang Didapat | Kesimpulan | Bukti |
|---|---|---|---|---|---|---|---|---|
| UJ-67 | FR-UMM-01 | P | Ganti bahasa | Klik switcher ID ke EN di setiap halaman | Seluruh label berganti bahasa | 20 halaman keempat peran berganti ke bahasa Inggris; tidak ada label Indonesia yang tertinggal. | Valid | [67](bukti-uji/UJ-67.jpg) |
| UJ-68 | FR-UMM-01 | P | Bahasa tersimpan | Pilih EN, reload halaman | Bahasa tetap EN | Setelah halaman dimuat ulang bahasa tetap Inggris. | Valid | [68](bukti-uji/UJ-68.jpg) |
| UJ-69 | FR-UMM-02 | P | Nilai sempurna | 10 benar dari 10 | Nilai 100 | Tampil "10 dari 10 soal benar" dengan nilai 100; tersimpan 100. | Valid | [69](bukti-uji/UJ-69.jpg) |
| UJ-70 | FR-UMM-02 | P | Nilai pecahan | 7 benar dari 9 | `Submission.score` dan `Grade.score` tersimpan 78 (pembulatan, KT-03); `Grade.percentage` 77.78; nilai yang tampil di siswa, guru, dan orang tua 77,78 | Tersimpan score 78 dan percentage 77.78; siswa, guru, dan orang tua melihat 77,78. | Valid | [70](bukti-uji/UJ-70.jpg) |
| UJ-71 | FR-UMM-02 | N | Manipulasi nilai dari klien | Payload submit ditambah `score: 100` | Nilai dihitung server; field `score` diabaikan | score: 100 dari klien diabaikan; server menghitung 1 dari 4 benar dan menyimpan nilai 25. | Valid | Respons API |
| UJ-72 | FR-UMM-02 | N | Opsi jawaban dari soal lain | `answerId` milik soal berbeda | Dianggap tidak dijawab (salah) | Opsi dari soal lain dihitung tidak dijawab: 1 dari 4 benar, nilai 25. | Valid | Respons API |
| UJ-73 | FR-UMM-03 | N | Siswa membuka halaman admin | Login siswa, buka `/dashboard/admin` | Dialihkan ke `/dashboard/student` | Dialihkan ke /dashboard/student. | Valid | [73](bukti-uji/UJ-73.jpg) |
| UJ-74 | FR-UMM-03 | N | Akses halaman tanpa login | Buka `/teacher/materials` tanpa sesi | Dialihkan ke `/auth/login` | Dialihkan ke /auth/login. | Valid | [74](bukti-uji/UJ-74.jpg) |
| UJ-75 | FR-UMM-03 | N | Siswa memanggil API guru | Siswa POST `/api/quizzes` | 403 (atau 401); kuis tidak tersimpan | API menjawab 403; kuis tidak tersimpan. | Valid | Respons API |
| UJ-76 | FR-UMM-03 | N | Panggil API tanpa login | GET `/api/materials` tanpa sesi | 401, bukan 500 | API menjawab 401. | Valid | Respons API |
| UJ-77 | FR-UMM-03 | N | Orang tua memanggil API siswa | Orang tua GET `/api/assignments` | 403 | API menjawab 403. | Valid | Respons API |
| UJ-78 | FR-UMM-04 | P | Logout | Klik Logout dari dashboard mana pun | Kembali ke `/auth/login`; membuka halaman terproteksi mengarah ke login | Keempat peran (admin, teacher1, student1, parent1) kembali ke /auth/login; membuka dasbor lagi dialihkan ke halaman masuk. | Valid | [78](bukti-uji/UJ-78.jpg) |
| UJ-79 | FR-UMM-04 | N | Tombol Back setelah logout | Logout lalu tekan Back | Data terproteksi tidak dapat dimuat ulang; dialihkan ke login | Tombol Back tetap berakhir di /auth/login; sesi kosong dan data tidak tampil. | Valid | [79](bukti-uji/UJ-79.jpg) |

## 4. Kecepatan

Target mengikuti keputusan KT-17.

| Yang diukur | Target | Hasil | Kesimpulan |
|---|---|---|---|
| Halaman tampil lengkap dengan datanya, jaringan 10 Mbps, 50 pengguna bersamaan (NFR-07) | Paling lama 3 detik | 95% dari 180 pemuatan selesai dalam 1,48 detik, paling lama 2,74 detik | Tercapai |
| API baca, 50 pengguna bersamaan (NFR-07) | 95% di bawah 1 detik | 95% dari 2.125 permintaan selesai dalam 0,30 detik, paling lama 0,48 detik. Saat browser ikut mengukur halaman di komputer yang sama: 95% dari 6.203 permintaan dalam 0,57 detik, paling lama 1,70 detik. Tanpa galat di kedua putaran | Tercapai |
| Kirim kuis 50 soal sampai nilai diterima (NFR-08) | 95% di bawah 2 detik | 95% dari 30 pengiriman selesai dalam 0,57 detik, paling lama 0,57 detik. Sepuluh siswa mengirim bersamaan | Tercapai |
| Halaman di situs live, jaringan 10 Mbps, satu pengguna | Paling lama 3 detik | 95% dari 54 pemuatan selesai dalam 1,09 detik, paling lama 1,63 detik | Tercapai |

Waktu tampil per halaman, dalam detik:

| Halaman | Lokal, 50 pengguna: median | Lokal, 50 pengguna: paling lama | Live, 1 pengguna: median | Live, 1 pengguna: paling lama |
|---|---|---|---|---|
| Masuk | 0,33 | 0,68 | 0,24 | 1,53 |
| Beranda admin | 0,68 | 0,93 | 0,83 | 1,00 |
| Kelas | 0,54 | 0,79 | 0,83 | 1,00 |
| Mata pelajaran | 0,61 | 0,90 | 0,65 | 0,77 |
| Akun pengguna | 0,73 | 0,96 | 0,69 | 0,81 |
| Beranda guru | 0,64 | 1,12 | 0,69 | 0,71 |
| Materi guru | 0,81 | 1,69 | 0,74 | 0,94 |
| Tugas guru | 1,57 | 2,74 | 0,59 | 0,67 |
| Kuis guru | 1,08 | 1,55 | 0,64 | 0,73 |
| Rekap nilai guru | 0,95 | 1,19 | 0,63 | 0,73 |
| Beranda siswa | 0,92 | 1,16 | 0,65 | 0,79 |
| Materi siswa | 0,68 | 0,93 | 0,62 | 0,73 |
| Tugas siswa | 0,59 | 2,54 | 0,65 | 0,76 |
| Kuis siswa | 0,58 | 0,87 | 0,72 | 0,80 |
| Nilai siswa | 0,67 | 0,81 | 0,64 | 0,64 |
| Beranda orang tua | 0,78 | 0,87 | 1,09 | 1,63 |
| Tugas anak | 0,68 | 1,04 | 0,88 | 0,89 |
| Nilai anak | 0,79 | 2,44 | 0,86 | 0,91 |

Cara mengukur:

- Waktu dihitung sejak alamat dibuka sampai data halaman tampil, dengan cache browser dimatikan (seperti kunjungan pertama), kecepatan 10 Mbps, dan latensi 40 ms. Setiap halaman dibuka 10 kali di lokal dan 3 kali di live.
- Lima puluh pengguna terdiri dari 34 siswa, 8 guru, 7 orang tua, dan 1 admin. Mereka memakai akun demo yang sama berulang dan membuka halaman serta data setiap 0,5 sampai 1,5 detik.
- Server, basis data, browser, dan 50 pengguna tiruan berjalan di satu komputer, jadi hasil lokal ikut menanggung beban alat ujinya.
- Pada putaran percobaan, ketika 50 akun login hampir bersamaan, Beranda admin sempat tampil dalam 3,05 detik. Kemungkinan besar karena pemeriksaan kata sandi (bcrypt) membebani prosesor. Setelah semua akun masuk, halaman yang sama tampil di bawah 1 detik.
- Situs live tidak diuji dengan 50 pengguna supaya tidak mengganggu layanan yang dipakai.

## 5. Tampilan dan kompatibilitas

| Yang diuji | Hasil | Kesimpulan |
|---|---|---|
| Lebar layar 360, 390, 768, 1024, 1366, dan 1920 px di Chrome (NFR-09) | 24 halaman keempat peran di enam lebar, total 144 tampilan. Tidak ada yang perlu digeser ke samping. Contoh: [360 px](bukti-uji/lebar-360.jpg), [1920 px](bukti-uji/lebar-1920.jpg) | Sesuai |
| Lebar layar 500, 1366, dan 1920 px di Firefox | 72 tampilan, tidak ada yang perlu digeser ke samping | Sesuai |
| Ukuran tombol dan tautan minimal 44 px (NFR-09) | Sesuai di 144 tampilan yang sama | Sesuai |
| Google Chrome 154 (NFR-13) | 79 skenario dijalankan | Sesuai |
| Mozilla Firefox 161 (NFR-13) | 79 skenario dijalankan | Sesuai |
| Microsoft Edge di Windows (NFR-13) | 11 langkah uji manual (bagian 6) | Sesuai |
| Windows dan Android (NFR-14) | Uji manual di perangkat asli: 11 langkah di Windows, 12 langkah di Android (bagian 6) | Sesuai |
| HTTPS di situs live (NFR-15) | Alamat `http://` dialihkan ke `https://`, dan alamat login memakai `https://` | Sesuai |

## 6. Uji manual di Windows dan Android

Bagian ini dikerjakan langsung oleh pemilik proyek dengan perangkat asli di situs https://elearning-portal-lime.vercel.app. Semua langkah sesuai dengan hasil yang diharapkan.

| No | Langkah | Hasil yang diharapkan | Edge di Windows | Chrome di Android |
|---|---|---|---|---|
| 1 | Masuk sebagai Guru (`teacher1@school.com`) | Beranda guru tampil | Sesuai | Sesuai |
| 2 | Buka Materi, tekan Tambah materi, pilih mapel VII-A, jenis Dokumen, unggah satu PDF, status Terbit, simpan | Materi muncul di daftar Sudah terbit | Sesuai | Sesuai |
| 3 | Buka Tugas, buat tugas jenis Teks untuk VII-A dengan tenggat besok | Tugas muncul di Masih berjalan. Pemilih tanggal bisa dipakai | Sesuai | Sesuai |
| 4 | Buka Kuis, buat kuis VII-A dengan 2 soal | Kuis muncul di daftar | Sesuai | Sesuai |
| 5 | Keluar, lalu masuk sebagai Siswa (`student1@school.com`) | Beranda siswa tampil | Sesuai | Sesuai |
| 6 | Buka Materi, buka PDF tadi | PDF terbuka atau terunduh | Sesuai | Sesuai |
| 7 | Buka Tugas, kirim jawaban untuk tugas tadi | Tugas pindah ke Sudah dikumpulkan | Sesuai | Sesuai |
| 8 | Buka Kuis, kerjakan kuis tadi sampai selesai | Nilai langsung tampil dan sesuai jawaban | Sesuai | Sesuai |
| 9 | Tekan EN di kanan atas, lalu muat ulang halaman | Semua teks berbahasa Inggris dan tetap Inggris. Tekan ID untuk mengembalikan | Sesuai | Sesuai |
| 10 | Keluar, masuk sebagai Orang tua (`parent1@school.com`), pilih anak, buka Nilai | Nilai kuis tadi tampil | Sesuai | Sesuai |
| 11 | Khusus ponsel: buka Menu dan gulir setiap halaman | Tidak ada halaman yang bergeser ke samping, semua tombol mudah ditekan | Tidak perlu | Sesuai |
| 12 | Keluar, lalu tekan tombol Kembali | Tetap di halaman masuk | Sesuai | Sesuai |

Perangkat yang dipakai:

| Perangkat | Sistem operasi | Browser | Hasil diterima |
|---|---|---|---|
| Komputer Windows | Windows, versi belum dicatat | Microsoft Edge, versi belum dicatat | 17 Des 2026 |
| Ponsel Android | Android, versi belum dicatat | Google Chrome, versi belum dicatat | 17 Des 2026 |

## 7. Temuan

Tidak ada skenario yang tidak valid. Empat temuan dari putaran uji pertama sudah diperbaiki, lalu ke-79 skenario dijalankan ulang di kedua browser:

| Kode | Temuan | Perbaikan |
|---|---|---|
| UJ-50 | Berkas `.exe` diterima saat mengumpulkan tugas | Hanya PDF, Word, PowerPoint, JPG, dan PNG yang diterima, diperiksa di form dan di server |
| B29 | Beranda guru menulis "Form penilaian belum tersedia", padahal guru sudah bisa menilai tugas | Teksnya kini menjelaskan cara memberi nilai |
| B30 | Tautan "Semua tugas" dan "Semua kuis" di halaman detail guru tingginya 20 px | Area tekannya kini 44 px |
| - | Rata-rata nilai di halaman siswa dan orang tua dibulatkan (83,33 tampil 83) | Kini tampil dengan paling banyak dua desimal, sama seperti nilai tugas dan kuis |

Keterbatasan: jenis berkas dikenali dari akhiran namanya. Berkas yang namanya diganti, misalnya `program.exe` menjadi `program.pdf`, tetap diterima, tetapi perangkat memperlakukannya sebagai PDF yang rusak.
