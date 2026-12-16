# Status Fitur EduFun Portal

Per 9 Desember 2026. Diperiksa langsung ke kode dan server yang berjalan, bukan disalin dari SRS. Pemeriksaan awal di `feat/redesign-ui` (commit `d5e180b`), lalu diperbarui setiap kali satu langkah rencana kerja selesai. Pembaruan terakhir: `feat/hapus-nama-sekolah` setelah langkah 27 (17 Des 2026). Kebutuhan mengacu ke [SRS.md](SRS.md), urutan pengerjaan ke [PRD.md](PRD.md) bagian 9.

Arti status:

| Status | Arti |
|---|---|
| **Selesai** | Semua kriteria penerimaan di SRS terpenuhi dan sudah diuji |
| **Sebagian** | Sebagian kriteria jalan, sisanya belum |
| **Belum** | Fitur inti belum dibuat |
| **Rusak** | Kodenya ada tetapi gagal saat dipakai |

## 1. Ringkasan

| Kelompok | Selesai | Sebagian | Rusak | Belum | Total |
|---|---|---|---|---|---|
| Kebutuhan fungsional (FR) | 30 | 0 | 0 | 0 | 30 |
| Kebutuhan nonfungsional (NFR) | 18 | 0 | 0 | 0 | 18 |
| Bug lama B1 s.d. B10 | 9 diperbaiki | 1 | 0 masih ada | | 10 |
| Bug baru B11 s.d. B31 | 21 diperbaiki | 0 | 0 terbuka | | 21 |
| Skenario uji black box (UJ) | 79 valid | 0 valid sebagian | | 0 belum diuji | 79 |

Gambaran singkat:

- **Yang sudah jalan:** login dan logout keempat role, dwibahasa (termasuk halaman 404 dan galat), tampilan baru (sidebar dan header), daftar materi, tugas, kuis, serta nilai untuk guru dan siswa, dan guru membuat materi. Semua API membalas 401/403/400 dengan benar. Orang tua masuk ke dashboard berisi daftar anak dan ringkasan perkembangan (langkah 16).
- **Inti skripsi sudah jalan (langkah 6):** siswa mengerjakan kuis dengan hitung mundur, mengirim, dan langsung melihat nilai otomatis beserta Tuntas/Belum tuntas.
- **Pengumpulan tugas (langkah 11):** siswa mengirim jawaban teks, boleh mengubahnya selama belum dinilai, dan kiriman setelah tenggat ditandai Terlambat.
- **Unggah berkas tugas (langkah 13):** siswa mengumpulkan satu berkas untuk tugas jenis Berkas, atau teks dan/atau berkas untuk Teks+Berkas. Berkas disimpan di Supabase Storage dan dibuka guru dari dialog penilaian. Guru juga bisa melampirkan satu berkas (misalnya lembar soal) saat membuat tugas. Jenis yang diterima: PDF, Word, PowerPoint, JPG, dan PNG.
- **Penilaian tugas (langkah 12):** guru membuka daftar pengumpulan per tugas, membaca jawaban, lalu memberi atau mengubah nilai dan umpan balik. Nilai langsung tampil di halaman tugas siswa dan di rekap nilai dengan angka yang sama.
- **Kelola tugas (langkah 14):** guru mengubah tugas (termasuk tenggat dan lampiran), menonaktifkan, dan menghapusnya. Tugas yang sudah dikumpulkan siswa hanya bisa dinonaktifkan.
- **Orang tua (langkah 15 sampai 17):** Beranda dengan ringkasan anak, halaman Tugas anak (status dan ketuntasan, lewat tenggat ditandai merah), dan halaman Nilai anak (riwayat per mapel dengan umpan balik guru dan pilihan mapel). Orang tua dengan beberapa anak memilih anak di setiap halaman.
- **Admin (langkah 19 sampai 23):** halaman Kelas untuk menambah, mengubah, menonaktifkan, dan menghapus kelas VII, VIII, IX, halaman Mata pelajaran untuk mengelola mapel per kelas, menetapkan guru pengampu, dan mengatur KKM, dan halaman Akun pengguna untuk membuat, mengubah, mereset kata sandi, menonaktifkan, dan menghapus akun guru, siswa, dan orang tua, termasuk menempatkan dan memindah kelas siswa serta menghubungkan setiap orang tua dengan anaknya. Beranda admin menampilkan jumlah akun guru, siswa, dan orang tua, jumlah kelas, dan jumlah mapel langsung dari database (langkah 23).
- **Kelola materi (langkah 24):** guru mengubah dan menghapus materi buatannya dari dialog materi; judul baru, status Draf, dan penghapusan langsung terlihat di halaman siswa.
- **Materi dokumen, video, dan gambar (langkah 25):** guru mengunggah dokumen (PDF, PowerPoint, Word) atau gambar (JPG, PNG), atau menempelkan tautan video. Siswa membuka dokumen di tab baru, memutar video YouTube langsung di dialog materi (tautan video lain dibuka di tab baru), dan melihat gambar langsung.
- **Yang belum ada:** semua kebutuhan fungsional skripsi sudah selesai. Uji black box untuk Bab 4 sudah dijalankan di Chrome dan Firefox, ditambah uji manual di Edge (Windows) dan Chrome (Android) ([HASIL-UJI.md](HASIL-UJI.md)).
- **Validasi server:** materi, kuis, dan tugas sudah divalidasi zod (tugas sejak langkah 10, B7 selesai). Data demo sudah sesuai MTs (kelas VII-IX, kuis 10 soal) sejak langkah 4. Cek akses API (B4) dan pembuatan materi (B1) sudah diperbaiki di langkah 1.

## 2. Status per kebutuhan fungsional

### 2.1 Admin

| ID | Fitur | Status | Sudah ada | Belum ada / masalah |
|---|---|---|---|---|
| FR-ADM-01 | Login admin | **Selesai** | Login dengan role ADMIN masuk ke `/dashboard/admin`. Password salah, email salah, dan role salah ditolak dengan pesan yang sama. Akun nonaktif ditolak. Halaman dijaga `requireAdmin()` | Tidak ada |
| FR-ADM-02 | Kelola data guru | **Selesai** | Halaman `/admin/users` tab Guru dan API `/api/admin/users` (langkah 21): tambah, ubah nama dan email, reset kata sandi, nonaktifkan, hapus, cari nama atau email. Email kembar ditolak 409 tanpa membedakan huruf besar dan kecil. Akun nonaktif ditolak saat login dan sesinya langsung berakhir. Guru yang masih mengampu mapel, punya materi, tugas, atau kuis, atau sudah menilai hanya bisa dinonaktifkan (409, KT-26, KT-28) | - |
| FR-ADM-03 | Kelola siswa dan penempatan kelas | **Selesai** | Tab Siswa (langkah 21): kelas wajib dipilih saat membuat siswa (KT-18 a), pindah kelas lewat form ubah langsung mengubah materi, tugas, dan kuis yang dilihat siswa tanpa login ulang, saring per kelas. Pengumpulan dan nilai lama tetap, dan rekap nilai guru menampilkan kelas mapelnya | - |
| FR-ADM-04 | Kelola orang tua dan tautan ke siswa | **Selesai** | Akun orang tua dikelola di tab Orang tua (langkah 21). Form akun orang tua punya bagian Anak yang terhubung (langkah 22): pilih siswa per kelas lalu Tambahkan, Lepas untuk memutus, semuanya tersimpan saat Simpan. Siswa yang sudah terhubung tampil "sudah terhubung" dan tidak bisa dipilih; bila tetap dikirim, API menjawab 409 `already_linked` dan form menampilkan "Sudah terhubung: nama". Melepas anak langsung menutup akses orang tua. Baris orang tua menampilkan nama anak, pencarian juga mencocokkan nama anak. Akun orang tua boleh tanpa anak, siswa nonaktif boleh dihubungkan (KT-29) | - |
| FR-ADM-05 | Kelola mata pelajaran | **Selesai** | Halaman `/admin/subjects` dan API mapel admin (langkah 20): pilih kelas, tambah, ubah, nonaktifkan, hapus; guru pengampu boleh kosong, KKM 0-100, nama kembar di kelas yang sama ditolak (KT-27); kelas hanya bisa diganti selama mapel kosong; hapus hanya mapel kosong (KT-26). Mapel atau kelas nonaktif tidak muncul di form guru (B19). Seed: 10 mapel x 3 kelas = 30 baris (KT-08 a) | Tidak ada |
| FR-ADM-06 | Kelola tingkat kelas VII, VIII, IX | **Selesai** | Halaman `/admin/classes` dan API kelas admin (langkah 19): tambah, ubah, nonaktifkan, hapus; tingkat hanya VII, VIII, IX; kelas kembar ditolak; hapus hanya kelas kosong (KT-26). Kriteria c: kelas aktif tampil di pilihan kelas halaman mapel (langkah 20) dan di pilihan kelas siswa (langkah 21) | - |

### 2.2 Guru

| ID | Fitur | Status | Sudah ada | Belum ada / masalah |
|---|---|---|---|---|
| FR-GRU-01 | Login guru | **Selesai** | Login TEACHER masuk ke `/dashboard/teacher`, role salah ditolak, halaman dijaga | Tidak ada |
| FR-GRU-02 | Kelola materi | **Selesai** | Daftar materi (Draf/Terbit) dan dialog isi. **Buat materi berfungsi** (B1 diperbaiki): hanya untuk mapel yang diampu, kelas diambil dari mapel, judul/status/jenis divalidasi. **Ubah materi dan Hapus materi** di dialog materi (langkah 24): hanya pembuatnya (guru lain 403), mapel dan kelas tetap, hapus permanen dengan konfirmasi. **Jenis materi** (langkah 25, KT-09): Teks, Dokumen (berkas PDF, DOC/DOCX, PPT/PPTX), Video (tautan), dan Gambar (berkas JPG/PNG); jenis lain ditolak di form dan di server (NFR-16); berkas diunggah ke Supabase Storage paling besar 50 MB, dan berkas lama terhapus saat diganti atau materinya dihapus | Tidak ada |
| FR-GRU-03 | Buat dan kelola tugas | **Selesai** | Daftar tugas (berjalan/lewat tenggat/nonaktif), form lengkap dengan validasi di browser, tugas tersimpan dan tampil di siswa, jumlah pengumpulan per tugas. Guru bisa melampirkan satu berkas saat membuat tugas (KT-24). Di halaman tugas guru bisa Ubah tugas (termasuk lampiran), Nonaktifkan/Aktifkan, dan Hapus. Tugas yang sudah dikumpulkan siswa tidak bisa dihapus, hanya dinonaktifkan. Nilai maksimal dan cara pengumpulan tetap bisa diubah; nilai yang sudah diberikan tetap dan persentasenya dihitung ulang (KT-25) | Kelas dan mapel tugas tidak bisa dipindah; buat tugas baru bila salah kelas |
| FR-GRU-04 | Tentukan tenggat tugas | **Selesai** | Input tenggat wajib, siswa melihat tenggat. **Server menolak tenggat kosong, bukan tanggal, atau yang sudah lewat (400) dengan pesan di bawah kolom Tenggat**. Tenggat bisa diubah dan siswa langsung melihat tenggat baru | Tidak ada |
| FR-GRU-05 | Buat dan kelola kuis pilihan ganda | **Selesai** | Daftar kuis aktif/nonaktif, form soal dengan 2-6 opsi dan kunci, batas waktu opsional, kuis tampil di siswa kelas itu. Server menolak kuis tanpa soal, soal kurang dari 2 opsi, opsi kembar, dan tipe selain pilihan ganda (400); hanya mapel yang diampu (403). **Di halaman kuis guru bisa Ubah kuis (termasuk mengubah satu soal), Nonaktifkan/Aktifkan, dan Hapus kuis dengan konfirmasi.** Setelah ada siswa yang mulai, soal, kunci, dan batas waktu terkunci dan kuis hanya bisa dinonaktifkan (KT-21 a) | Tidak ada |
| FR-GRU-06 | Tentukan kunci jawaban | **Selesai** | Radio memilih tepat satu kunci. Server menolak soal tanpa kunci atau dengan dua kunci (400). Kunci tidak dikirim ke siswa | Tidak ada |
| FR-GRU-07 | Lihat hasil kuis siswa | **Selesai** | Tautan "Lihat hasil" di daftar kuis membuka `/teacher/quizzes/[id]`: siswa yang sudah mengerjakan (waktu kirim, jumlah benar, nilai, Tuntas/Belum tuntas), yang sedang mengerjakan, dan yang belum mengerjakan; rata-rata kelas di kepala halaman. Hanya guru pemilik kuis | Tidak ada |
| FR-GRU-08 | Nilai tugas dan beri umpan balik | **Selesai** | Halaman `/teacher/assignments/[id]` (hanya guru pemilik): Perlu dinilai, Sudah dinilai, Belum mengumpulkan, dengan tanda Terlambat. Dialog penilaian berisi jawaban siswa (teks dan link berkas), nilai 0 sampai nilai maksimal (di luar itu 400), dan umpan balik opsional; nilai boleh diubah. `Submission` dan `Grade` ditulis dalam satu transaksi. Orang tua melihat nilai dan umpan balik guru di `/parent/grades` (langkah 17, UJ-40) | Tidak ada |

### 2.3 Siswa

| ID | Fitur | Status | Sudah ada | Belum ada / masalah |
|---|---|---|---|---|
| FR-SIS-01 | Login siswa | **Selesai** | Login STUDENT masuk ke `/dashboard/student`, role salah dan akun nonaktif ditolak | Tidak ada |
| FR-SIS-02 | Lihat dan akses materi | **Selesai** | Hanya materi Terbit dari kelas sendiri yang tampil, dikelompokkan per mapel. Dialog materi (langkah 25): video YouTube diputar langsung dengan link Buka di YouTube, tautan video lain lewat tombol Buka video, dokumen lewat tombol Buka dokumen (PDF tampil di browser), gambar tampil langsung dengan link Buka gambar ukuran penuh | Tidak ada |
| FR-SIS-03 | Lihat tugas | **Selesai** | Tugas kelas sendiri dikelompokkan Perlu dikerjakan, Lewat tenggat, dan Sudah dikumpulkan, lengkap dengan tenggat dan sisa waktu. Status Belum dinilai, Terlambat, dan nilai tampil di daftar; dialog menampilkan jawaban yang dikirim, nilai, dan umpan balik guru | Tidak ada |
| FR-SIS-04 | Kumpulkan tugas | **Selesai** | `POST /api/assignments/[id]/submit`: hanya siswa kelas tugas itu, satu kiriman per siswa per tugas (unik di database), kirim ulang menimpa selama belum dinilai (409 bila sudah dinilai), kiriman setelah tenggat diterima dan ditandai Terlambat. Teks wajib untuk jenis Teks, berkas wajib untuk jenis Berkas, minimal salah satu untuk Teks+Berkas. Berkas diunggah lewat `POST /api/assignments/[id]/upload` ke Supabase Storage. Jenis selain PDF, DOC/DOCX, PPT/PPTX, JPG/PNG ditolak (NFR-16) | Jenis dikenali dari akhiran nama, bukan isi berkas. Berkas bisa dibuka siapa pun yang punya link-nya |
| FR-SIS-05 | Kerjakan kuis | **Selesai** | Kuis dimulai di server (waktu mulai tercatat, soal tanpa kunci). Navigasi antarsoal, satu pilihan per soal, setiap pilihan langsung tersimpan di server (cadangan di perangkat bila koneksi putus), pengerjaan yang waktunya habis tanpa dikirim dinilai dari jawaban tersimpan, penghitung soal terjawab, hitung mundur dari jam server dan kirim otomatis saat waktu habis, konfirmasi yang menyebut nomor soal kosong | Tidak ada |
| FR-SIS-06 | Kirim jawaban kuis | **Selesai** | POST `/api/quizzes/[id]/submit`: jawaban per soal, `Submission`, dan `Grade` dalam satu transaksi. Satu kali pengerjaan (409 untuk kiriman kedua). Kiriman lewat batas waktu + 60 detik ditolak | Tidak ada |
| FR-SIS-07 | Lihat nilai kuis langsung | **Selesai** | Layar hasil langsung setelah kirim: nilai, "8 dari 10 soal benar", Tuntas/Belum tuntas, KKM. Nilai sama di daftar kuis, rekap siswa, dan rekap guru | Tidak ada |
| FR-SIS-08 | Lihat rekap nilai | **Selesai** | Rekap per mapel dengan rata-rata dan KKM, hanya nilai milik sendiri, ringkasan di dashboard. Nilai kuis masuk otomatis dengan label "Dinilai otomatis", nilai tugas masuk begitu guru menyimpan nilai (langkah 12) | Tidak ada |

### 2.4 Orang tua

| ID | Fitur | Status | Sudah ada | Belum ada / masalah |
|---|---|---|---|---|
| FR-ORT-01 | Login orang tua | **Selesai** | Login PARENT masuk ke `/dashboard/parent` yang berisi daftar anak dan ringkasan. Role salah dan password salah ditolak. Menu orang tua: Beranda, Tugas, Nilai | |
| FR-ORT-02 | Lihat perkembangan anak | **Selesai** | Halaman `/dashboard/parent` (langkah 16) di atas API `/api/parent/children` dan `/progress`: pemilih anak bila lebih dari satu (KT-23 a), kelas, tugas belum dikumpulkan dan ketuntasan, nilai terbaru, jumlah materi, kuis sudah dari total, rata-rata nilai. Anak orang lain ditolak di halaman dan API 403 (UJ-63); tanpa anak muncul "Belum ada anak terhubung, hubungi admin." (UJ-64) | |
| FR-ORT-03 | Pantau ketuntasan tugas anak | **Selesai** | Halaman `/parent/assignments` (langkah 17) di atas API `/api/parent/children/[id]/assignments`: kelompok lewat tenggat (merah, paling atas), belum dikumpulkan, sudah dikumpulkan; ketuntasan di kepala halaman. Label status sama persis dengan halaman tugas siswa, termasuk Terlambat pada tugas yang sudah dinilai | |
| FR-ORT-04 | Lihat nilai anak | **Selesai** | Halaman `/parent/grades` (langkah 17): riwayat nilai per mapel, terbaru di atas, dengan rata-rata, KKM, Tuntas/Belum tuntas, dan umpan balik guru; pengelompokan sama dengan rekap siswa. Pilihan mapel (`?mapel=`) disetujui pemilik proyek 13 Des 2026 | Pemisahan per tahun ajaran belum dibuat dan bukan kriteria SRS FR-ORT-04. Kelas dan tahun ajarannya sudah bisa diatur admin sejak langkah 19 |

### 2.5 Umum

| ID | Fitur | Status | Sudah ada | Belum ada / masalah |
|---|---|---|---|---|
| FR-UMM-01 | Dwibahasa Indonesia/Inggris | **Selesai** (halaman yang ada) | Tombol bahasa di login, header, dan halaman galat. Kamus `id`/`en` punya kunci yang sama. Default Indonesia, pilihan tersimpan. Halaman 404, galat, dan galat login dwibahasa. Deskripsi halaman ikut bahasa aktif. Halaman Akun pengguna admin (langkah 21) dan bagian Anak yang terhubung (langkah 22) juga memakai kamus | - |
| FR-UMM-02 | Penilaian otomatis kuis | **Selesai** | `src/lib/grading.ts`: `Skor = benar / total x 100`, soal kosong dan opsi soal lain dihitung salah. Dipakai POST kirim kuis. Lulus semua baris tabel SRS 4.5 | Tidak ada |
| FR-UMM-03 | Kontrol akses berbasis role | **Selesai** (halaman dan API yang ada) | Semua halaman dijaga di server dengan `requireX()`, role salah dialihkan ke dashboard sendiri. Semua API membalas 401 tanpa login dan 403 untuk role salah (B4, B14 diperbaiki). Materi, tugas, dan kuis hanya bisa dibuat untuk mapel yang diampu, dengan isian divalidasi di server (B7 diperbaiki). Orang tua membaca data anak tertaut lewat `/api/parent/*` dan tetap 403 di API siswa (B9 diperbaiki). Sesi paling lama 8 jam dan status akun dicek setiap akses (B8 diperbaiki) | Tidak ada. `middleware.ts` belum ada, tetapi bukan kriteria SRS. Halaman dan API baru di langkah 21 sampai 25 juga wajib dijaga |
| FR-UMM-04 | Logout | **Selesai** | Tombol Keluar di sidebar, menu akun, dan halaman galat, untuk keempat role. Setelah logout diarahkan ke login. Tombol Back setelah logout tidak membuka halaman lama | Tidak ada |

## 3. Status kebutuhan nonfungsional

| ID | Kebutuhan | Status | Catatan |
|---|---|---|---|
| NFR-01 | Password di-hash bcrypt | **Selesai** | 31 dari 31 akun berawalan `$2b$12$` |
| NFR-02 | Kontrol akses di server | **Selesai** (halaman dan API yang ada) | Semua `page.tsx` memanggil `requireX()` dan semua route API memanggil `requireApiRole()`. UJ-37, 39, 46, 59, 63, dan 73 s.d. 77 lulus. B4, B5, B6, B7, B8, B9, dan B14 diperbaiki. `middleware.ts` belum ada (usulan, bukan kriteria) |
| NFR-03 | Sesi terbatas, status akun dicek ulang | **Selesai** | Sesi paling lama 8 jam sejak login (KT-16). Status dan role akun dicek ke database setiap kali sesi dibaca: akun yang dinonaktifkan atau diubah role-nya langsung kehilangan akses. Sejak langkah 21 sesi juga berakhir bila admin mereset kata sandi akun itu |
| NFR-04 | Rahasia tidak masuk repositori | **Selesai** | `.env*` diabaikan git kecuali `.env.example` (tanpa rahasia). `elearning-portal.zip` yang berisi `.env` lama sudah dihapus dari `master`; isinya masih ada di riwayat git, tetapi tidak dipakai lagi. Diperiksa 17 Des 2026: token sesi situs live tidak bisa dibuka dengan kedua kunci lama (B12) |
| NFR-05 | Kunci jawaban aman, penilaian di server | **Selesai** | Kunci tidak pernah dikirim ke siswa (daftar, mulai, kirim). Nilai dihitung di server; `score` dari klien diabaikan |
| NFR-06 | Validasi masukan di server | **Selesai** | Semua endpoint yang menerima body divalidasi zod dengan pesan per field: POST materi; POST dan PATCH kuis; simpan jawaban dan kirim kuis; POST dan PATCH tugas, kirim tugas, alamat unggah berkas, dan nilai tugas; POST dan PATCH kelas, mapel, dan akun admin. Body bukan JSON 400. Teks berisi karakter NUL (B27) atau surrogate tunggal (B28) 400 |
| NFR-07 | Waktu respons halaman dan API | **Selesai** | 50 pengguna bersamaan di build produksi lokal, jaringan 10 Mbps: halaman p95 1,48 detik (paling lama 2,74), API baca p95 0,30 detik. Situs live, satu pengguna: p95 1,09 detik |
| NFR-08 | Waktu penilaian otomatis | **Selesai** | 30 pengiriman kuis 50 soal, sepuluh siswa bersamaan: p95 0,57 detik (build produksi lokal) |
| NFR-09 | Antarmuka responsif | **Selesai** | 24 halaman keempat role di 360, 390, 768, 1024, 1366, dan 1920 px tanpa geser mendatar, semua target sentuh minimal 44 px |
| NFR-10 | Dwibahasa menyeluruh | **Selesai** (halaman yang ada) | Lihat FR-UMM-01 |
| NFR-11 | Kode rapi dan terketik | **Selesai** | `tsc`: 0 error. `eslint src`: 0 error, 0 warning. Perubahan schema lewat `prisma migrate` sejak `fix/nfr-tersisa`: migrasi awal `0_init` diuji di database kosong, di database lama dari `db push`, dan dengan satu kolom percobaan |
| NFR-12 | Integritas data nilai | **Selesai** | Kirim kuis dalam satu transaksi dengan constraint unik (`studentId`, `quizId`). Lima kiriman bersamaan: satu tersimpan, empat 409 |
| NFR-13 | Kompatibilitas browser | **Selesai** | 79 skenario dijalankan di Chrome 154 dan Firefox 161 dengan hasil sama. Edge di Windows diuji manual oleh pemilik repo, semua langkah sesuai (HASIL-UJI.md bagian 6). Safari tidak termasuk target (KT-17) |
| NFR-14 | Portabilitas OS | **Selesai** | Jalan di Linux. Dibuka di Windows dan Android lewat uji manual pemilik repo, semua langkah sesuai (KT-17) |
| NFR-15 | HTTPS di produksi | **Selesai** | Situs live di Vercel: HTTP dialihkan ke HTTPS, alamat login memakai `https://` |
| NFR-16 | Batas unggah berkas | **Selesai** | Ukuran paling besar 50 MB (batas paket gratis Supabase), diperiksa di form dan ditolak penyimpanan, untuk tugas dan materi. Jenis yang diterima: PDF, DOC/DOCX, PPT/PPTX, JPG/PNG (KT-09, 16 Des 2026); materi Dokumen tanpa gambar, materi Gambar hanya JPG/PNG. Diperiksa di form dan di server dari akhiran nama berkas |
| NFR-17 | Perangkat pengguna | **Selesai** | Aplikasi web, cukup lewat browser |
| NFR-18 | Pesan galat dapat dipahami | **Selesai** | `fix/nfr-tersisa`: halaman yang gagal memuat data menyebut penyebabnya (sesi berakhir, tidak berhak, data tidak ada, server bermasalah, server tidak terjangkau); dulu selalu menyalahkan koneksi internet. Halaman masuk tidak lagi menyalahkan kata sandi saat server bermasalah. Form kuis dan tugas menyebut sesi yang berakhir. Pesan field dari API tetap berbahasa Inggris dan diterjemahkan form |

## 4. Daftar bug

### 4.1 Bug lama (Lampiran B SRS)

| Kode | Masalah | Status | Rencana perbaikan |
|---|---|---|---|
| B1 | Guru selalu 403 saat membuat materi karena ID guru tertukar | **Diperbaiki** | `fix/api-foundation` |
| B2 | Form materi belum punya input berkas atau URL | **Diperbaiki** (pilihan mapel dan kelas sejak `feat/redesign-ui`; tautan video dan berkas dokumen atau gambar sejak `feat/materi-video-dokumen`) | `feat/materi-video-dokumen` |
| B3 | Rujukan ID guru tidak konsisten di skema | **Sebagian** (diatasi di kode lewat helper `findWritableSubject` dan `lockWritableSubject`; skema dibiarkan dan dicatat sebagai keterbatasan rancangan) | Tambal di kode: `fix/api-foundation`. Alasannya di SRS 5.4 butir 6 |
| B4 | API materi membalas 500 untuk orang yang tidak berhak | **Diperbaiki** | `fix/api-foundation` |
| B5 | Dashboard admin terbuka untuk siapa pun | **Diperbaiki** | |
| B6 | Halaman materi tanpa cek role di server | **Diperbaiki** | |
| B7 | POST tugas dan kuis tanpa validasi dan cek kepemilikan | **Diperbaiki** (kuis di `feat/validasi-kuis-server`, tugas di `fix/validasi-tugas`) | |
| B8 | Sesi 30 hari tanpa cek ulang status akun | **Diperbaiki** | `fix/sesi-isactive` |
| B9 | Orang tua ditolak di semua API data | **Diperbaiki** (orang tua membaca data anak lewat `/api/parent/*`, tetap 403 di API siswa) | `feat/api-orang-tua` |
| B10 | Server tidak membatasi tipe soal dan jumlah kunci | **Diperbaiki** | `feat/validasi-kuis-server` |

### 4.2 Bug baru dari pemeriksaan ini (belum masuk SRS)

| Kode | Prioritas | Masalah | Lokasi |
|---|---|---|---|
| B11 | **Tinggi** | **Diperbaiki** (`fix/halaman-galat`). Orang tua setelah login masuk ke 404 tanpa menu, sehingga tidak bisa logout | `src/lib/auth-utils.ts:27-28`, `src/app/auth/login/page.tsx:20` |
| B12 | **Tinggi** | **Diperbaiki** (`chore/rapikan-repo`): zip dihapus dari `master`. Isi lama masih ada di riwayat git, jadi dianggap bocor dan tidak boleh dipakai lagi. Diperiksa 17 Des 2026: `.env` lokal dan situs live memakai kunci lain. Dulu: `elearning-portal.zip` di repo (commit `d7aa73e`, sudah di-push) berisi `.env` dan `.env.local` lengkap dengan `NEXTAUTH_SECRET` dan `DATABASE_URL` | root repo |
| B13 | **Tinggi** | **Diperbaiki** (`fix/cascade-hapus`, KT-26). `onDelete: Cascade`: menghapus guru, kelas, atau mapel ikut menghapus nilai siswa. Kini relasi ke data belajar memakai `Restrict`, jadi basis data menolak hapus seperti itu | `prisma/schema.prisma:131,159-163,180-184,209-213,266-276,307-309,320-332` dll. |
| B14 | Rendah | **Diperbaiki** (`fix/api-foundation`). Role salah dijawab 401, seharusnya 403 | `api/teacher/data/route.ts:10`, POST `api/assignments` dan `api/quizzes` |
| B15 | Sedang | **Diperbaiki** (`fix/api-foundation`). Kelas tidak dicek sepasang dengan mapel, sehingga konten bisa dikirim ke kelas mana pun | POST `api/materials`, `api/assignments`, `api/quizzes` |
| B16 | Sedang | **Diperbaiki** (`chore/seed-mts`). Nilai tugas yang sama tampil 99 di halaman tugas dan 85 di rekap karena seed mengacak keduanya terpisah. Seed kini menyalin `Submission.score` ke `Grade`; penilaian guru (langkah 12, `feat/penilaian-tugas`) menulis keduanya dalam satu transaksi, dan nilai di halaman tugas sama dengan rekap | `src/lib/seed.ts` |
| B17 | Sedang | **Diperbaiki** (`chore/seed-mts`). Seed kuis hanya 1 soal 1 opsi dengan nilai maksimum 50, skor acak, tanpa baris `Grade` | `src/lib/seed.ts:182-246` |
| B18 | Sedang | **Diperbaiki** (`chore/seed-mts`). Seed kelas 1-6, tahun 2024-2025, mapel bernama "Subject 1..10" | `src/lib/seed.ts:30-31`, `prisma/schema.prisma:110` |
| B19 | Sedang | **Diperbaiki** (`fix/api-foundation`). Mapel atau kelas nonaktif tetap muncul di form guru | `api/teacher/data/route.ts:23-26` |
| B20 | Rendah | **Diperbaiki** (`fix/halaman-galat`). Halaman galat NextAuth `/auth/error` tidak ada (404) | `src/lib/auth.ts:107` |
| B21 | Rendah | **Diperbaiki** (`fix/halaman-galat`). Halaman 404 dan galat tidak dwibahasa. Metadata judul hardcode | `src/app` (tidak ada `not-found.tsx`), `src/app/layout.tsx:19-23` |
| B22 | Rendah | **Diperbaiki** (`fix/api-foundation`). Body JSON rusak jadi 500, seharusnya 400 | tiga route POST |
| B23 | Rendah | **Diperbaiki** (`feat/validasi-kuis-server`). Form kuis memaksa tepat 4 opsi, padahal minimal 2. Kini 2 sampai 6 | `teacher/quizzes/client-page.tsx:50,80` |
| B24 | Rendah | **Diperbaiki** (`fix/api-foundation`). `fileUrl` materi tidak dibatasi ke http/https | `api/materials/route.ts:51,85` |
| B25 | Rendah | **Diperbaiki** (`chore/seed-mts`). `prisma.config.ts` merujuk `prisma/seed.ts` yang tidak ada | `prisma.config.ts:10` |
| B26 | Rendah | **Diperbaiki** (`chore/rapikan-repo`). `npm run lint` ikut memeriksa `.kilo/worktrees`, sehingga bisa gagal karena salinan repo di sana. Kini `.kilo/` diabaikan | `eslint.config.mjs` |
| B27 | Sedang | **Diperbaiki** (`fix/materi-nul`). Teks berisi karakter NUL (`\u0000`) di judul, deskripsi, isi, atau URL materi, serta `subjectId` berisi NUL di POST materi, kuis, dan tugas, berakhir 500 karena PostgreSQL menolaknya. Kini teks seperti itu ditolak 400 dengan nama field (pemeriksaan bersama di `src/lib/schemas/text.ts`), dan `subjectId` yang bukan UUID dijawab 403 tanpa menyentuh basis data (`findWritableSubject`). Teks tugas berisi NUL ditolak 400 sejak langkah 10 | `src/lib/schemas/material.ts`, `src/lib/ownership.ts` |
| B28 | Rendah | **Diperbaiki** (`fix/validasi-teks-kuis`). Teks berisi surrogate UTF-16 tunggal (potongan emoji yang rusak, mis. `\ud800`) di judul, deskripsi, soal, dan pilihan kuis; judul, deskripsi, instruksi, dan alamat lampiran tugas; jawaban teks siswa; serta umpan balik guru berakhir 500 karena Prisma menolaknya. Kini ditolak 400 dengan nama field, sama seperti materi, kelas, mapel, dan akun yang sudah lebih dulu memakai `isWellFormedText`. Emoji utuh tetap diterima | `src/lib/schemas/quiz.ts`, `src/lib/schemas/assignment.ts` |
| B29 | Rendah | **Diperbaiki** (`fix/temuan-uji`). Beranda guru masih menulis "Form penilaian belum tersedia", padahal penilaian sudah ada sejak langkah 12. Teksnya kini menjelaskan cara memberi nilai | `focusNote` di `src/lib/dictionaries/id.ts` dan `en.ts` |
| B30 | Rendah | **Diperbaiki** (`fix/temuan-uji`). Tautan kembali "Semua tugas" dan "Semua kuis" tingginya 20 px, di bawah target sentuh 44 px. Kini 44 px | `src/app/teacher/assignments/[id]`, `src/app/teacher/quizzes/[id]` |
| B31 | Sedang | **Diperbaiki** (`fix/nfr-tersisa`). Bila guru mengganti tugas menjadi Teks saat siswa sudah memilih berkas di dialog, berkas itu tetap ikut dikirim sehingga jawaban teksnya selalu ditolak 422, dengan pesan yang menyalahkan koneksi. Kini siswa diberi tahu perubahannya, kotak jawaban tampil, dan berkasnya tidak dikirim | `src/app/student/assignments/client-page.tsx` |

## 5. Yang sedang berjalan

| Pekerjaan | Branch | Status |
|---|---|---|
| Rombak tampilan teal dan mustard, sidebar dan header, ikon | `feat/redesign-ui` | **Selesai**, di-merge lewat PR #1 |
| Dokumen status dan rencana kerja ini | `docs/status-fitur` | **Selesai**, di-merge lewat PR #2 |
| Fondasi API: cek akses, kepemilikan mapel, validasi materi | `fix/api-foundation` | **Selesai**, di-merge lewat PR #3 |
| Judul login menyebut e-learning, bukan portal IPA | `fix/teks-login` | **Selesai**, di-merge lewat PR #4 |
| Halaman galat dan dashboard sementara orang tua | `fix/halaman-galat` | **Selesai**, di-merge lewat PR #5 |
| Sesi 8 jam dan cek status akun setiap akses | `fix/sesi-isactive` | **Selesai**, di-merge lewat PR #6 |
| Data demo MTs: kelas VII-IX, kuis 10 soal, nilai tugas konsisten | `chore/seed-mts` | **Selesai**, di-merge lewat PR #7 |
| Validasi kuis di server, form 2-6 opsi, KKM per mapel | `feat/validasi-kuis-server` | **Selesai**, di-merge lewat PR #8 |
| Penilaian otomatis kuis, hitung mundur, simpan jawaban di server, KKM | `feat/penilaian-otomatis-kuis` | **Selesai**, di-merge lewat PR #9 |
| Hasil kuis per siswa untuk guru | `feat/hasil-kuis-guru` | **Selesai**, di-merge lewat PR #10 |
| Ubah, nonaktifkan, dan hapus kuis | `feat/kelola-kuis` | **Selesai**, di-merge lewat PR #11 |
| Teks berisi karakter NUL tidak lagi 500 (B27) | `fix/materi-nul` | **Selesai**, di-merge lewat PR #12 |
| Validasi tugas di server dan pesan galat di form tugas | `fix/validasi-tugas` | **Selesai**, di-merge lewat PR #13 |
| Siswa mengumpulkan tugas teks, kirim ulang sebelum dinilai, tanda Terlambat | `feat/pengumpulan-tugas-teks` | **Selesai**, di-merge lewat PR #14 |
| Guru menilai tugas dan memberi umpan balik, nilai masuk rekap | `feat/penilaian-tugas` | **Selesai**, di-merge lewat PR #15 |
| Unggah berkas jawaban siswa dan lampiran guru | `feat/unggah-berkas` | **Selesai**, di-merge lewat PR #16 |
| Ubah, nonaktifkan, dan hapus tugas | `feat/kelola-tugas` | **Selesai**, di-merge lewat PR #17 |
| API data anak untuk orang tua | `feat/api-orang-tua` | **Selesai**, di-merge lewat PR #18 |
| Diagram UML perancangan untuk naskah skripsi | `docs/diagram-uml` | **Selesai**, di-merge lewat PR #19 |
| Dashboard orang tua dengan pemilih anak dan ringkasan | `feat/dashboard-orang-tua` | **Selesai**, di-merge lewat PR #20 |
| Halaman tugas dan nilai anak | `feat/orang-tua-tugas-nilai` | **Selesai**, di-merge lewat PR #21 |
| Hapus data induk tidak lagi ikut menghapus nilai siswa (B13) | `fix/cascade-hapus` | **Selesai**, di-merge lewat PR #22 |
| Kelola kelas VII, VIII, IX | `feat/admin-kelas` | **Selesai**, di-merge lewat PR #23 |
| Kelola mata pelajaran per kelas | `feat/admin-mapel` | **Selesai**, di-merge lewat PR #24 |
| Merapikan status di dokumen | `docs/rapikan-status` | **Selesai**, di-merge lewat PR #25 |
| Kelola akun guru, siswa, dan orang tua, penempatan kelas siswa | `feat/admin-akun` | **Selesai**, di-merge lewat PR #26 |
| Hubungkan orang tua dengan anaknya dari form akun orang tua | `feat/admin-tautan-orang-tua` | **Selesai**, di-merge lewat PR #27 |
| Angka ringkas di Beranda admin: jumlah akun per role, kelas, dan mapel | `feat/admin-statistik` | **Selesai**, di-merge lewat PR #28 |
| Ubah dan hapus materi oleh guru pembuatnya | `feat/materi-edit-hapus` | **Selesai**, di-merge lewat PR #29 |
| Materi dokumen, video, dan gambar | `feat/materi-video-dokumen` | **Selesai**, di-merge lewat PR #30 |
| Teks kuis dan tugas berisi karakter rusak tidak lagi 500 (B28) | `fix/validasi-teks-kuis` | **Selesai**, di-merge lewat PR #31 |
| Merapikan repo: ESLint, `.env.example`, README, hapus zip lama | `chore/rapikan-repo` | **Selesai**, di-merge lewat PR #32 |
| Hasil uji black box, kecepatan, dan kompatibilitas untuk Bab 4 | `docs/hasil-uji-black-box` | **Selesai**, di-merge lewat PR #33. Uji manual Edge dan Android selesai 17 Des 2026 |
| Temuan uji: teks Beranda guru (B29), tautan kembali (B30), rata-rata nilai dua desimal | `fix/temuan-uji` | **Selesai**, di-merge lewat PR #34 |
| Jenis berkas unggahan dibatasi (NFR-16, UJ-50) | `feat/batasi-jenis-berkas` | **Selesai**, di-merge lewat PR #35 |
| NFR yang masih sebagian: rahasia produksi (NFR-04), migrasi Prisma (NFR-11), pesan penyebab galat (NFR-18) | `fix/nfr-tersisa` | **Selesai**, di-merge lewat PR #36 |
| Nama sekolah dihapus dan nama aplikasi menjadi "EduFun"; hasil uji manual Edge dan Android (NFR-13, NFR-14) | `feat/hapus-nama-sekolah` | **Selesai**, PR #37 |

## 6. Rencana kerja

Aturan main (dari AGENTS.md):

- Satu langkah dikerjakan di satu branch, dimulai dari `master` terbaru.
- Langkah baru dianggap selesai setelah lolos `tsc`, lint, build, dan uji jalan.
- Status di bagian 2 sampai 4 dokumen ini serta di SRS dan PRD diperbarui di branch yang sama.

Satu sesi kira-kira satu hari kerja.

Status langkah: **Belum mulai**, **Dikerjakan**, **Menunggu review** (PR terbuka), **Selesai** (sudah di-merge).

### 6.1 Ringkasan urutan

| # | Tahap | Branch | Sesi | Menutup | Status |
|---|---|---|---|---|---|
| 0 | Prasyarat | PR `feat/redesign-ui`, tangani B12 | | B12 | PR selesai. Zip dihapus di langkah 26; rahasia di Vercel sudah diperiksa (B12) |
| 1 | Fondasi | `fix/api-foundation` | 1 | B1, B3 (sebagian, diatasi lewat helper; skema belum diseragamkan), B4, B14, B15, B19, B22, B24 | Selesai (PR #3) |
| 2 | Fondasi | `fix/halaman-galat` | 0,5 | B11, B20, B21 | Selesai (PR #5) |
| 3 | Fondasi | `fix/sesi-isactive` | 0,5 | B8, NFR-03 | Selesai (PR #6) |
| 4 | Fondasi | `chore/seed-mts` | 1 | B16, B17, B18, B25 | Selesai (PR #7) |
| 5 | M1 Kuis | `feat/validasi-kuis-server` | 0,75 | B7 (kuis), B10, B23 | Selesai (PR #8) |
| 6 | M1 Kuis | `feat/penilaian-otomatis-kuis` | 1,5 | FR-UMM-02, FR-SIS-05, FR-SIS-06, FR-SIS-07, NFR-05, NFR-08, NFR-12 | Selesai (PR #9) |
| 7 | M1 Kuis | `feat/hasil-kuis-guru` | 1 | FR-GRU-07 | Selesai (PR #10) |
| 8 | M1 Kuis | `feat/kelola-kuis` | 1 | FR-GRU-05 | Selesai (PR #11) |
| 9 | M1 Kuis | `feat/timer-kuis` | 1 | FR-SIS-05 | Digabung ke langkah 6 |
| 10 | M3 Tugas | `fix/validasi-tugas` | 0,5 | B7 (tugas), FR-GRU-04 | Selesai (PR #13) |
| 11 | M3 Tugas | `feat/pengumpulan-tugas-teks` | 1,5 | FR-SIS-03, FR-SIS-04 | Selesai (PR #14) |
| 12 | M3 Tugas | `feat/penilaian-tugas` | 1,5 | FR-GRU-08, FR-SIS-08 | Selesai (PR #15) |
| 13 | M3 Tugas | `feat/unggah-berkas` | 1 | FR-SIS-04, FR-GRU-03, NFR-16, B24 | Selesai (PR #16) |
| 14 | M3 Tugas | `feat/kelola-tugas` | 1 | FR-GRU-03, FR-GRU-04 | Selesai (PR #17) |
| 15 | M2 Orang tua | `feat/api-orang-tua` | 1 | B9 | Selesai (PR #18) |
| 16 | M2 Orang tua | `feat/dashboard-orang-tua` | 1 | FR-ORT-01, FR-ORT-02 | Selesai (PR #20) |
| 17 | M2 Orang tua | `feat/orang-tua-tugas-nilai` | 1 | FR-ORT-03, FR-ORT-04, FR-GRU-08 (kriteria c) | Selesai (PR #21) |
| 18 | M4 Admin | `fix/cascade-hapus` | 0,5 | B13, KT-26 | Selesai (PR #22) |
| 19 | M4 Admin | `feat/admin-kelas` | 1 | FR-ADM-06 (kriteria a dan b) | Selesai (PR #23) |
| 20 | M4 Admin | `feat/admin-mapel` | 1 | FR-ADM-05, B19 | Selesai (PR #24) |
| 21 | M4 Admin | `feat/admin-akun` | 2 | FR-ADM-02, FR-ADM-03, FR-ADM-06 (kriteria c) | Selesai (PR #26) |
| 22 | M4 Admin | `feat/admin-tautan-orang-tua` | 0,5 | FR-ADM-04, KT-29 | Selesai (PR #27) |
| 23 | M4 Admin | `feat/admin-statistik` | 0,5 | KT-15 | Selesai (PR #28) |
| 24 | M5 Materi | `feat/materi-edit-hapus` | 1 | FR-GRU-02 | Selesai (PR #29) |
| 25 | M5 Materi | `feat/materi-video-dokumen` | 1 | FR-GRU-02, FR-SIS-02, B2 | Selesai (PR #30) |
| 26 | Kapan saja | `chore/rapikan-repo` | 0,5 | B26, NFR-04 (bersama B12 di langkah 0), NFR-11 (migrasi Prisma menyusul di `fix/nfr-tersisa`) | **Selesai** (PR #32) |
| 27 | M6 | `docs/hasil-uji-black-box` | 2 | Bab 4 skripsi | **Selesai**, PR #33. Uji manual Edge dan Android selesai 17 Des 2026 |

Total sekitar 27 sesi.

Ada tiga titik pemeriksaan:

- **Setelah langkah 6 (sekitar 5-6 sesi):** demo inti skripsi sudah bisa jalan. Siswa mengerjakan kuis, lalu nilainya keluar otomatis.
- **Setelah langkah 14:** alur tugas lengkap dari guru ke siswa dan kembali ke guru.
- **Setelah langkah 23:** semua 30 kebutuhan fungsional punya implementasi.

Langkah 23 (statistik admin), yang dulu paling aman ditunda, sudah selesai (PR #28). Langkah 9 (timer) sudah digabung ke langkah 6.

### 6.2 Rincian per langkah

#### Langkah 0. Prasyarat

- [x] Buat PR `feat/redesign-ui` lewat link yang sudah disiapkan, cek, lalu merge ke `master`
- [x] B12: zip sudah dihapus dari `master` (langkah 26). `NEXTAUTH_SECRET` di `.env` lokal dan di Vercel bukan nilai lama dari zip (diperiksa 17 Des 2026). Riwayat git tidak ditulis ulang
- [x] Jawab keputusan tahap fondasi di bagian 7 (semua diputuskan 9 Des 2026, lihat 7.1)

#### Langkah 1. `fix/api-foundation`

Tujuan: semua API membalas 401/403/400 dengan benar, dan guru bisa membuat materi.

- [x] Helper `requireApiRole(roles)` yang mengembalikan user atau `NextResponse` 401/403, tanpa `redirect()`
- [x] Pakai helper itu di keenam route API, termasuk `/api/teacher/data` (role salah jadi 403)
- [x] Helper `findWritableSubject(user, subjectId)` di `src/lib/ownership.ts` lewat relasi `teacher.userId`, untuk B1 dan B3
- [x] POST `/api/materials`: cek kepemilikan dengan helper itu, `classId` diambil dari mapel (bukan dari body), dan skema zod pertama
- [x] JSON rusak dibalas 400

Uji: UJ-22, UJ-23, UJ-25, UJ-75, UJ-76, UJ-77. Guru membuat materi teks lalu siswa melihatnya.
Selesai bila: tidak ada lagi 500 untuk akses tanpa login atau dengan role salah, dan teacher1 bisa menyimpan materi.

Hasil: 48 uji curl lulus (semua role, kasus negatif, validasi), form materi diuji di browser, build sukses. Review independen menemukan 3 masalah (batas lulus kuis 0 berubah jadi 60; batas panjang isian materi tidak ada di form; pesan galat 400 yang salah) dan semuanya sudah diperbaiki. Tambahan di luar rencana awal: kepemilikan mapel juga dicek di POST tugas dan kuis (UJ-27), mapel atau kelas nonaktif tidak bisa dipilih (B19), dan `fileUrl` hanya menerima http/https (B24).

#### Langkah 2. `fix/halaman-galat`

Tujuan: tidak ada pengguna yang terjebak di halaman tanpa jalan keluar.

- [x] `src/app/not-found.tsx` dan `error.tsx` dwibahasa, dengan tombol kembali dan tombol Keluar
- [x] Halaman `/auth/error`
- [x] Untuk sementara, orang tua yang login diarahkan ke halaman "Dashboard orang tua sedang disiapkan" yang punya tombol Keluar, sampai langkah 16 selesai (sudah diganti di langkah 16)
- [x] Metadata halaman ikut bahasa aktif (deskripsi berganti; judul memang sama di kedua bahasa)

Uji: login parent1 lalu bisa logout. Ganti bahasa di halaman 404.

Hasil: login orang tua lewat form masuk ke `/dashboard/parent`, logout dari sidebar dan laci mobile kembali ke login. Halaman 404 menampilkan tombol Ke beranda dan Keluar, berganti ke bahasa Inggris. `error.tsx` diuji dengan route yang sengaja melempar galat. `/auth/error` menampilkan pesan sesuai kode. Tanpa login, `/dashboard/parent` dialihkan ke login; siswa dialihkan ke dashboard siswa.

#### Langkah 3. `fix/sesi-isactive`

Butuh: KT-16 (diputuskan 9 Des 2026: opsi a, 8 jam dan cek setiap akses).

- [x] Callback `jwt` membaca ulang `isActive` dan `role` dari DB
- [x] `maxAge` sesi 8 jam

Uji: nonaktifkan student1 lewat SQL saat sesinya masih hidup. Permintaan berikutnya harus ditolak. Setelah itu aktifkan lagi.

Hasil: login baru mendapat sesi 8 jam. Saat student1 dinonaktifkan lewat SQL, sesi yang masih hidup langsung ditolak (API 401, halaman dialihkan ke login), dan login ulang juga ditolak. Setelah diaktifkan lagi, akses kembali. Mengubah role di database juga memutus sesi. Token uji dengan waktu login 9 jam lalu ditolak, 7,9 jam lalu masih diterima. Sesi 30 hari yang dibuat sebelum perubahan ini dianggap habis, jadi semua pengguna perlu login ulang sekali.

#### Langkah 4. `chore/seed-mts`

Butuh: KT-01, KT-02, KT-07, KT-08, KT-10, dan **izin menjalankan `db:seed`**.

- [x] Kelas VII-A, VIII-A, IX-A tahun 2026/2027, dengan mapel IPA per kelas
- [x] Nama guru dan siswa yang wajar, lebih dari satu siswa per kelas
- [x] Kuis 10 soal × 4 opsi, tepat 1 kunci per soal, nilai maksimum 100, tanpa skor palsu
- [x] Tugas: ada yang sudah lewat tenggat, `Grade` menyalin `Submission.score`, dan sebagian ada umpan baliknya
- [x] Materi dokumen punya `fileUrl` atau diubah jadi materi teks. Refleksi materi dihapus
- [x] Perbaiki rujukan seed di `prisma.config.ts` (B25)

Uji: `npm run db:seed` jalan, lalu cek jumlah baris di DB.

Hasil: `npm run db:seed` dan `npx prisma db seed` sama-sama jalan. Isi database: 3 kelas (VII-A 4 siswa, VIII-A 3, IX-A 3), 10 guru dengan satu mapel masing-masing di ketiga kelas (30 baris mapel), 10 orang tua (11 tautan, `parent1` punya dua anak). Materi 12 (semua teks, 11 terbit, 1 draf). Kuis 4 x 10 soal x 4 opsi, tepat 1 kunci, nilai maksimum 100, tanpa pengerjaan. Tugas 5 (2 sudah lewat tenggat pukul 23.59), 7 pengumpulan (1 terlambat), 5 nilai yang sama persis dengan `Submission.score`, 4 dengan umpan balik. Kolom `Submission.materialId` (refleksi materi, KT-10) dihapus dari skema. Materi VIDEO dan PDF menunggu langkah unggah berkas.

#### Langkah 5. `feat/validasi-kuis-server`

Butuh: KT-01, KT-02, KT-13, KT-20 (semua sudah diputuskan).

- [x] Skema: tabel `QuizAnswer`, unik `Submission(studentId, quizId)`, enum `QuestionType` hanya pilihan ganda, kolom `Subject.kkm` (default 75). `startedAt` dipindah ke langkah 6 karena baru dipakai saat alur mulai dan kirim kuis dibuat
- [x] zod di POST `/api/quizzes`: judul wajib, minimal 1 soal, minimal 2 opsi per soal, tepat 1 kunci, tipe hanya pilihan ganda, batas waktu opsional
- [x] Cek kepemilikan mapel
- [x] Form: jumlah opsi 2 sampai 6 (B23). `maxScore` dan `passingScore` dihapus dari form, batas waktu boleh dikosongkan
- [x] Siswa tidak melihat soal yang dinonaktifkan

Uji: UJ-31 s.d. UJ-33, UJ-35 s.d. UJ-37.

Hasil: 23 kasus POST `/api/quizzes` diuji dengan curl. Kuis valid (2, 4, dan 6 opsi, dengan dan tanpa batas waktu) tersimpan 201. Kuis tanpa soal, `questions` tidak dikirim, 1 opsi, 7 opsi, tanpa kunci, dua kunci, TRUE_FALSE, SHORT_ANSWER, judul kosong, soal kosong, opsi kosong, opsi kembar, batas waktu 0/301/2,5/"abc", mapel kosong, dan `isCorrect` berupa string ditolak 400 dengan nama field. Mapel guru lain 403, tanpa login 401, siswa 403, JSON rusak 400. `maxScore: 50`, `passingScore: 99`, dan bobot soal 77 dari klien diabaikan (tersimpan 100, bawaan, dan bawaan). Soal yang dinonaktifkan tidak terkirim ke siswa (10 menjadi 9). Pengerjaan kedua untuk kuis yang sama ditolak constraint unik di database. Karakter NUL di judul, deskripsi, soal, atau pilihan ditolak 400 (sebelumnya 500). Form di browser: tambah pilihan sampai 6 (tombol hilang), pilihan kembar diberi peringatan, hapus pilihan menggeser kunci dengan benar, kuis tersimpan dengan batas waktu kosong. Simpan dengan pilihan kembar menampilkan pesan "Ada pilihan yang sama" (bukan "belum lengkap") dan pesan hilang setelah diperbaiki. Dialog tidak bisa ditutup selama menyimpan.

#### Langkah 6. `feat/penilaian-otomatis-kuis` (inti skripsi)

Butuh: KT-03, KT-04, KT-14, KT-20, KT-21 (semua sudah diputuskan).

- [x] Fungsi murni `src/lib/grading.ts`: `Skor = benar / total × 100`, soal kosong dihitung salah, opsi dari soal lain dihitung salah
- [x] Uji fungsi dengan tabel SRS 4.5: 8 dari 10 = 80, 0 benar, semua benar, nilai pecahan
- [x] Skema `Submission.startedAt` (dan `submittedAt` boleh kosong selama dikerjakan) serta `POST /api/quizzes/[id]/start` (KT-20 a: hitung mundur, kirim otomatis, toleransi server 60 detik)
- [x] `POST /api/quizzes/[id]/submit`: hanya siswa kelas itu, skor dari klien diabaikan, `Submission` + `QuizAnswer` + `Grade` ditulis dalam satu transaksi, kiriman kedua 409
- [x] Label Tuntas/Belum tuntas dari `Subject.kkm` di samping nilai kuis dan tugas (KT-13), di daftar kuis, rekap siswa, rekap guru, dan dashboard siswa
- [x] UI: tombol Kirim aktif, konfirmasi yang menyebut nomor soal kosong, keadaan mengirim dan galat, layar hasil "8 dari 10 soal benar, nilai 80"
- [x] Nilai kuis muncul di `/student/grades` dengan label "Dinilai otomatis"
- [x] Isi langkah 9 ikut dikerjakan: hitung mundur, kirim otomatis, penanda soal kosong. Konfirmasi saat menutup dialog diganti keterangan bahwa waktu tetap berjalan dan pilihan tersimpan
- [x] Jawaban tersimpan di server setiap dipilih (`PUT /api/quizzes/[id]/answers`, `Submission.draftAnswers`). Bila waktu habis tanpa dikirim (perangkat mati, browser ditutup), server menilai jawaban tersimpan saat daftar kuis atau nilai dibuka siswa maupun guru

Uji: UJ-52 s.d. UJ-57, UJ-69 s.d. UJ-72.
Selesai bila: FR-UMM-02, FR-SIS-06, dan FR-SIS-07 berstatus Selesai.

Hasil: fungsi penilaian lulus 17 kasus (semua baris tabel SRS 4.5, kuis tanpa soal ditolak, batas KKM 75). Lewat API di build produksi: kirim sebelum mulai 409; mulai mengirim 10 soal tanpa kunci dan mulai ulang memakai waktu mulai yang sama; 8 dari 10 dengan `score: 100` palsu tersimpan 80 (`Submission` 80, 10 baris `QuizAnswer`, `Grade` 80/100, `gradedBy` kosong); kiriman kedua dan mulai setelah kirim 409; kuis kelas lain 404; guru 403; tanpa login 401; body rusak 400; 7 dari 9 (satu soal dinonaktifkan) tersimpan 78 dan tampil 77,78; kiriman 21 menit 30 detik pada kuis 20 menit ditolak 409, kiriman 20 menit 30 detik diterima; lima kiriman bersamaan menghasilkan satu 201 dan empat 409; kuis yang semua soalnya nonaktif 422; hitungan pengumpulan guru hanya menghitung yang sudah dikirim; kuis 50 soal dinilai dalam 0,09 detik (37 dari 50 = 74, Belum tuntas). Di browser (1280 px dan 360 px, bahasa Indonesia dan Inggris): kerjakan kuis 8 benar, 1 salah, 1 kosong, konfirmasi menyebut soal kosong, hasil 80 Tuntas KKM 75; keluar di tengah kuis, daftar menampilkan "Sedang dikerjakan" dan "Lanjutkan kuis", pilihan kembali saat dilanjutkan; waktu habis mengirim otomatis dan menampilkan hasil; pengerjaan yang lewat batas tanpa terkirim dinilai dari jawaban tersimpan (lihat paragraf berikut); rekap siswa, rekap guru, dan dashboard menampilkan nilai dengan Tuntas/Belum tuntas. Tidak ada galat di konsol. Review kode independen menemukan 8 masalah dan semuanya diperbaiki lalu diuji ulang. Status waktu habis di daftar kini dihitung dengan jam server, bukan jam perangkat. Kuis yang dinonaktifkan guru saat dikerjakan (404) dan sesi yang habis (401) menampilkan pesan yang jelas, tidak lagi "periksa koneksi" yang bisa dicoba terus; galat server 500 tetap bisa dicoba lagi tanpa kehilangan pilihan. Fokus papan ketik pindah ke isi layar setiap kali layar berganti, dan ke kelompok Sudah dikerjakan setelah dialog ditutup. Konfirmasi menampilkan nomor soal kosong yang bisa diklik. Teks Inggris "1 minutes" diperbaiki.

Penilaian saat waktu habis tanpa dikirim (atas permintaan pengguna, 9 Des 2026): simpan draf sebelum mulai 409, tanpa login 401, guru 403, body rusak 400; 8 jawaban dikirim dan 6 tersimpan (id soal asing dan opsi soal lain dibuang); mulai ulang mengembalikan 6 jawaban tersimpan. Setelah waktu habis, daftar kuis siswa, daftar kuis guru pemilik, dan rekap nilai guru pemilik masing-masing menilai draf 5 benar, 1 salah, 4 kosong menjadi 50 (10 baris `QuizAnswer`, satu `Grade`, `submittedAt` = batas waktu, draf dikosongkan); guru lain tidak memicu penilaian; delapan permintaan daftar bersamaan menghasilkan satu nilai. Kirim, simpan, atau mulai yang terlambat dijawab 409 `expired` dan yang dinilai draf, bukan isi kiriman (kiriman 10 benar tetap 50). Kiriman 30 detik lewat batas masih diterima. Kuis tanpa batas waktu tidak pernah dinilai otomatis. Di browser: 4 soal dijawab, sambungan ke server diblokir, pesan "Jawaban terakhir belum tersimpan" muncul, lalu hilang dan jawaban ke-5 tersimpan setelah sambungan pulih; penyimpanan perangkat dihapus, waktu dibuat habis, daftar kuis dan halaman nilai menampilkan nilai dengan Belum tuntas, KKM 75. Review kode independen menemukan 7 masalah dan semuanya diperbaiki lalu diuji ulang: draf kini disimpan per soal dengan waktu pilih (pilihan lama dari tab atau perangkat lain ditolak, salinan usang di perangkat tidak lagi menimpa jawaban server; diuji di browser), perangkat hanya mengirim ulang pilihan yang belum dikonfirmasi, antrean simpan berhenti saat dialog ditutup dan pilihan yang belum terkirim dikirim sekali lagi (diuji: soal ke-6 yang dipilih saat sambungan diblokir tetap sampai setelah Keluar), baris pengerjaan dikunci saat menyimpan dan menilai (10 simpanan bersamaan tersimpan semua; simpanan dan penilaian bersamaan menghasilkan satu nilai), dan id kuis yang bukan UUID (mis. berisi NUL) dijawab 404, bukan 500.

#### Langkah 7. `feat/hasil-kuis-guru`

- [x] `GET /api/quizzes/[id]/results`, hanya untuk pemilik kuis (guru lain 403)
- [x] Halaman `/teacher/quizzes/[id]`: daftar siswa dengan waktu kirim, jumlah benar, nilai, dan siswa yang belum mengerjakan
- [x] Tautan "Lihat hasil" di setiap baris daftar kuis guru

Uji: UJ-38, UJ-39.

Hasil: kuis Besaran (VII-A, 4 siswa) dikerjakan student1 (8 benar, 80), student2 (6 benar, 60), dan student3 (waktu habis, 5 jawaban tersimpan, dinilai 50 dan diberi keterangan "Waktu habis, dinilai dari jawaban tersimpan"); student4 belum mengerjakan, lalu tampil Sedang mengerjakan setelah memulai. API dan halaman menampilkan nilai yang sama dengan yang dilihat siswa di `/api/grades`, rata-rata 63,33 dan 1 dari 3 tuntas. `teacher2` 403 di API dan halaman tidak ditemukan; siswa dan admin 403; tanpa login 401; kuis yang tidak ada dan id bukan UUID 404. Di browser 1280, 768, dan 360 px, bahasa Indonesia dan Inggris: tabel di layar lebar, baris bertumpuk di ponsel, tanpa scroll horizontal dan tanpa galat konsol. Review kode independen menemukan 1 masalah dan sudah diperbaiki: menu Kuis di sidebar kini tetap tersorot di halaman turunan seperti hasil kuis (`aria-current="true"`; `"page"` tetap hanya untuk halaman itu sendiri).

#### Langkah 8. `feat/kelola-kuis`

- [x] PATCH dan DELETE `/api/quizzes/[id]` dengan cek pemilik (ditambah GET untuk mengisi form ubah)
- [x] Soal dan kunci tidak bisa diubah bila kuis sudah dikerjakan (KT-21). Judul, deskripsi, dan status aktif tetap bisa diubah. Batas waktu ikut terkunci, karena mengubahnya mengubah waktu siswa yang sedang mengerjakan
- [x] Tombol Ubah, Nonaktifkan, dan Hapus dengan konfirmasi di halaman detail kuis

Uji: UJ-34.

Hasil: lewat API di build produksi: tanpa login 401; siswa 403; guru lain 403 untuk GET, PATCH, dan DELETE; id bukan UUID dan kuis yang tidak ada 404; PATCH kosong, batas waktu negatif, `isActive` berupa teks, dan JSON rusak 400. Kuis yang belum dikerjakan: judul dan deskripsi tersimpan (deskripsi kosong jadi NULL), soal diganti dua soal baru dengan kunci yang benar dan tanpa opsi yatim di database. Setelah student1 memulai: ganti soal dan batas waktu lain 409 `locked`, batas waktu yang sama plus judul 200, hapus 409 `has_attempts`; siswa lalu mengirim dan mendapat 50 (1 dari 2 benar) sesuai kunci baru. Nonaktifkan: kuis hilang dari daftar siswa, mulai 404, hasil guru tetap terbuka; aktifkan: muncul lagi. UJ-34: kuis Sistem Gerak (VIII-A) dihapus, hilang dari daftar student5, mulai 404, soal ikut terhapus, hapus kedua 404. Balapan (10 kali masing-masing): hapus bersamaan dengan siswa mulai selalu 404 tanpa `Submission` tersisa; ubah soal bersamaan dengan siswa mulai selalu konsisten (siswa menerima soal baru, atau PATCH 409 dan siswa menerima soal lama). Uji balapan pertama menemukan siswa sesekali mendapat 422 karena kuis, soal, dan opsi dibaca dengan query terpisah; kini dibaca dalam satu snapshot (REPEATABLE READ) dan 422 tidak muncul lagi. Di browser (1280, 768, dan 360 px, bahasa Indonesia dan Inggris): buat kuis baru masih berfungsi; ubah soal 1 lalu simpan, judul di halaman ikut berubah; nonaktifkan lewat konfirmasi lalu aktifkan; Escape menutup konfirmasi; hapus lewat konfirmasi kembali ke daftar kuis. Kuis yang sudah dimulai siswa: tombol Hapus diganti catatan, form ubah hanya berisi judul dan deskripsi dengan keterangan terkunci. Bila siswa mulai saat form ubah terbuka, simpan menampilkan pesan terkunci, dan form digulir ke pesan itu. Tanpa scroll horizontal dan tanpa galat konsol.

#### Langkah 9. `feat/timer-kuis`

Digabung ke langkah 6, karena hitung mundur dan kirim otomatis (KT-20 a) dibutuhkan alur mulai dan kirim kuis.

- [x] `POST /api/quizzes/[id]/start` mencatat waktu mulai
- [x] Hitung mundur, kirim otomatis saat waktu habis, server menerima toleransi 60 detik
- [x] Penanda soal yang belum dijawab. Konfirmasi sebelum menutup dialog diganti keterangan di soal pertama, karena pilihan tetap tersimpan dan kuis bisa dilanjutkan

#### Langkah 10. `fix/validasi-tugas`

- [x] zod di POST `/api/assignments`: judul wajib, tenggat di masa depan, nilai maksimum bilangan bulat positif, jenis pengumpulan valid
- [x] Teks tugas berisi karakter NUL ditolak 400 dengan `hasNoNul` dari `src/lib/schemas/text.ts` (sisa B27)
- [x] Cek kepemilikan mapel, dengan kelas diambil dari mapel (sudah ada sejak langkah 1, diuji ulang)
- [x] Form menampilkan pesan galat sesuai penyebab, bukan "Gagal menyimpan"

Uji: UJ-26 s.d. UJ-29.

Hasil: skema `createAssignmentSchema` (`src/lib/schemas/assignment.ts`) diuji 23 kasus. Lewat API di build produksi: UJ-26 tugas VII-A tersimpan 201 (judul, deskripsi, instruksi, nilai maksimal 100, jenis Teks) dan tampil di daftar student1; UJ-27 mapel guru lain 403, sedangkan `classId` kelas lain di body diabaikan dan tugas tetap masuk kelas mapelnya (VII-A); UJ-28 judul kosong dan judul tidak dikirim 400 "Title is required"; UJ-29 tenggat kemarin 400 "Deadline must be after the current time". Ditambah: tenggat tidak dikirim, berupa teks "besok", atau tanpa zona waktu 400; nilai maksimal -5, 2,5, 1001, dan teks 400 (tidak dikirim berarti 100); jenis pengumpulan selain FILE/TEXT/BOTH 400; judul berisi NUL 400; body kosong 400 dengan semua field wajib; body array dan JSON rusak 400; siswa dan orang tua 403; tanpa login 401. Di browser (1280 dan 360 px, bahasa Indonesia dan Inggris): form kosong menandai judul dan tenggat; tugas valid tersimpan dan muncul di daftar; instruksi berisi karakter NUL ditolak server dan pesannya tampil di bawah kolom Instruksi dengan fokus pindah ke kolom itu; jam perangkat dibuat mundur 3 hari sehingga form meloloskan tenggat yang menurut server sudah lewat, lalu pesan server tampil di bawah kolom Tenggat; mapel guru lain (permintaan diubah) menampilkan "Anda tidak mengampu mata pelajaran ini" di atas form dan form digulir ke pesan itu. Kolom judul, deskripsi, dan instruksi kini punya batas panjang yang sama dengan server. Tanpa scroll horizontal dan tanpa galat konsol.

#### Langkah 11. `feat/pengumpulan-tugas-teks`

Butuh: KT-05, KT-06, KT-19 (diputuskan 10 Des 2026, lihat bagian 7.1).

- [x] Unik `Submission(studentId, assignmentId)`
- [x] `POST /api/assignments/[id]/submit`: hanya siswa kelas itu, jawaban kosong 400, `isLate` diisi otomatis, boleh kirim ulang selama belum dinilai
- [x] Form teks di dialog tugas siswa (jenis Teks dan Teks+Berkas; jenis Berkas ditambah di langkah 13)
- [x] Status Terlambat dan Sudah dinilai, serta umpan balik guru tampil. Dialog tugas guru menyebut jumlah kiriman terlambat

Uji: UJ-47 s.d. UJ-49, UJ-51.

Hasil: lewat API di build produksi: UJ-48 jawaban teks tersimpan 201 dengan `isLate` false, kirim ulang 200 menimpa baris yang sama (id tetap); UJ-49 jawaban kosong, hanya spasi, tidak dikirim, atau berupa angka 400 "Answer is required" dan tidak tersimpan; UJ-51 tugas yang tenggatnya lewat diterima 201 dengan `isLate` true. Ditambah: tugas yang sudah dinilai menolak kirim ulang 409 dan nilai serta jawaban lama utuh; tugas jenis Berkas 422; jenis Teks+Berkas dengan teks 201; tugas kelas lain, tugas nonaktif, id bukan UUID, dan id berisi NUL 404; jawaban berisi NUL dan JSON rusak 400; guru dan orang tua 403; tanpa login 401; 8 kiriman pertama bersamaan menghasilkan satu baris (satu 201, sisanya 200). Di browser (1280 dan 360 px): UJ-47 tugas tampil dengan tenggat, sisa waktu, dan status; kirim kosong menampilkan "Jawaban wajib diisi" dan fokus pindah ke kolom jawaban; kirim menampilkan "Jawaban terkirim" beserta jawabannya dan fokus pindah ke jawaban itu; Ubah jawaban mengisi form dengan jawaban lama, Batal ubah mengembalikan tampilan semula; tugas yang sudah dinilai menampilkan 85/100 dan umpan balik guru tanpa tombol ubah; tugas Berkas hanya menampilkan keterangan; tugas lewat tenggat menampilkan peringatan lalu label Terlambat di dialog dan daftar. Tanpa scroll horizontal dan tanpa galat konsol. Catatan untuk langkah 12: bila siswa mengirim ulang sebelum dinilai, guru menilai jawaban terbaru.

#### Langkah 12. `feat/penilaian-tugas`

Butuh: KT-13, KT-14.

- [x] `GET /api/assignments/[id]/submissions`, hanya untuk pemilik tugas
- [x] Daftar pengumpulan dan form nilai serta umpan balik untuk guru (halaman `/teacher/assignments/[id]`, dibuka dari dialog tugas)
- [x] Simpan `Submission.score`, `feedback`, dan `Grade` dalam satu transaksi (`PATCH /api/submissions/[id]/grade`). Nilai di luar 0 sampai nilai maksimum ditolak
- [x] Unik `Grade(studentId, assignmentId)` dan `Grade(studentId, quizId)`, supaya mengubah nilai memperbarui baris rekap yang sama

Uji: UJ-40 s.d. UJ-42, UJ-58.
Selesai bila: nilai di halaman tugas dan di rekap sama (B16 tertutup).

Hasil: lewat API di build produksi: UJ-40 nilai 85 dengan umpan balik "Bagus, lengkapi kesimpulan" tersimpan 200, `Submission` dan satu baris `Grade` (persentase 85) terisi, `gradedBy` teacher1; UJ-41 nilai 150 dan UJ-42 nilai -5 ditolak 400 dengan pesan rentang. Ditambah: nilai 2,5, berupa teks, atau tidak dikirim 400; nilai 0 dan 100 (batas) diterima; umpan balik kosong disimpan NULL, berisi NUL 400; JSON rusak 400; mengubah nilai memperbarui baris `Grade` yang sama; tugas bernilai maksimal 50: nilai 51 ditolak "0 to 50", nilai 37 tersimpan dengan persentase 74; siswa tidak bisa mengirim ulang setelah dinilai (409); guru lain 403, siswa dan orang tua 403, tanpa login 401, id bukan UUID dan pengumpulan yang tidak ada 404. GET daftar pengumpulan: guru lain, siswa, dan orang tua 403, tanpa login 401. Balapan: siswa mengirim ulang bersamaan dengan guru menyimpan nilai, 22 kali dengan jeda berbeda: selalu tepat satu yang berhasil (guru 200 dan siswa 409, atau siswa 200 dan guru 409 `resubmitted`), guru tidak pernah menilai jawaban yang belum ia baca; 6 simpan nilai bersamaan menghasilkan satu baris `Grade`. Di browser (1280 dan 360 px, bahasa Indonesia dan Inggris): dialog tugas guru punya tombol "Lihat dan nilai pengumpulan"; halaman pengumpulan menampilkan 3 dari 4 siswa, Perlu dinilai (dengan Terlambat), Sudah dinilai, dan Belum mengumpulkan; simpan kosong menampilkan "Isi nilai." dan 150 menampilkan pesan rentang, fokus ke kolom nilai; simpan 85 menampilkan "Nilai tersimpan", baris pindah ke Sudah dinilai, dan setelah dialog ditutup fokus kembali ke baris siswa itu; nilai lama terisi saat Ubah nilai; siswa mengirim ulang saat dialog guru terbuka: simpan menampilkan pesan jawaban baru, jawaban terbaru tampil, nilai yang diketik tetap ada, lalu simpan kedua berhasil; guru lain membuka halaman itu mendapat halaman tidak ditemukan. Siswa melihat nilai 80 dan tanda Terlambat di halaman tugas, dan nilai 80 yang sama di rekap. UJ-58: rekap student3 berisi nilai tugas IPA 80 dan kuis Matematika 30, rata-rata 55. Tanpa scroll horizontal dan tanpa galat konsol. Catatan: rekap memakai skala 0-100 seperti KKM, jadi tugas bernilai maksimal selain 100 tampil sebagai persentase (37/50 tampil 74 di rekap).

#### Langkah 13. `feat/unggah-berkas`

Butuh: KT-09. KT-19 sudah diputuskan (a: teks atau berkas, minimal salah satu).

Keputusan pemilik repo (11 Des 2026): berkas di satu bucket Supabase `berkas` yang publik, tanpa batas jenis dan ukuran dari portal untuk saat ini. Batas 50 MB per berkas berasal dari paket gratis Supabase.

- [x] `src/lib/storage.ts` dan `src/lib/files.ts`: alamat unggah, cek berkas, hapus berkas, nama berkas aman. Berkas masuk folder `tugas/<tugas>/<siswa>/<acak>/<nama>`
- [x] `POST /api/assignments/[id]/upload` memberi alamat unggah sekali pakai; browser mengunggah langsung ke penyimpanan karena Vercel menolak body lebih dari 4,5 MB
- [x] Input berkas untuk tugas berjenis Berkas dan Teks+Berkas, dengan persen kemajuan; link berkas di dialog siswa dan dialog penilaian guru
- [x] `Submission.fileUrl` hanya dibentuk server dari berkas di folder siswa itu sendiri; `fileUrl` materi hanya http/https (B24, langkah 1)
- [x] Berkas lama dihapus dari penyimpanan saat diganti atau dihapus siswa
- Tidak dikerjakan: route unduh yang memeriksa sesi, karena bucket publik. Siapa pun yang punya link berkas bisa membukanya
- [x] Lampiran guru (KT-24): kolom `Assignment.attachmentUrl`, `POST /api/assignments/upload`, isian Lampiran di form Buat tugas, link lampiran di dialog tugas guru dan siswa. Mengganti dan menghapus lampiran dikerjakan di langkah 14
- Diperbaiki juga: tombol "Ubah jawaban" langsung mengirim ulang jawaban lama alih-alih membuka form (ada sejak langkah 11)

Uji: UJ-50.

Hasil: 56 uji API di build produksi lulus: tanpa login 401, guru dan orang tua 403, siswa kelas lain 404; nama berkas kosong, bukan teks, berisi NUL, atau lebih dari 500 karakter 400; tugas Teks menolak berkas 422; jenis Berkas tanpa berkas 400; berkas milik siswa lain, alamat dengan `..`, berkas yang belum terunggah, dan berkas 0 byte 400; berkas tersimpan 201 dan isinya sama saat dibuka; kirim ulang menimpa baris yang sama dan berkas lama terhapus; Teks+Berkas menerima salah satu atau keduanya, kosong keduanya 400; setelah dinilai 409 dan berkas yang dinilai tidak ikut terhapus; 5 kiriman bersamaan menghasilkan satu baris dan satu berkas. Penyimpanan: 49 MB diterima, 51 MB ditolak. Di browser (1280 dan 360 px, Indonesia dan Inggris): kirim kosong, berkas kosong, berkas di atas 50 MB, unggahan putus, dan penyimpanan tidak tersedia masing-masing menampilkan pesan yang sesuai dan berkas tetap terpilih; pengiriman yang diulang tidak mengunggah dua kali; pemilih berkas bisa dibuka dengan keyboard; tanpa scroll horizontal. UJ-50 lulus sebagian: berkas melebihi batas ditolak dengan pesan, sedangkan `.exe` diterima sesuai keputusan di atas. Catatan: berkas yang sudah terunggah tetapi tidak jadi dikumpulkan (misalnya halaman ditutup) tetap tertinggal di penyimpanan.

Hasil lampiran guru: 25 uji API lulus: tanpa login 401, siswa dan orang tua 403; lampiran boleh kosong; lampiran milik guru lain, alamat web, alamat dengan `..`, berkas yang belum terunggah, dan berkas 0 byte 400 tanpa membuat tugas; `attachmentUrl` yang dikirim langsung di body diabaikan; lampiran terlihat oleh guru dan siswa kelas tujuan, tidak oleh kelas lain. Di browser (1280 px Indonesia dan 360 px Inggris): persen kemajuan tampil, unggahan putus dan penyimpanan tidak tersedia menampilkan pesan dengan isian form tetap ada, simpan ulang tidak mengunggah dua kali, dan siswa bisa membuka lampiran. Uji lama diulang dan tetap lulus. Kolom `attachmentUrl` sudah ditambahkan ke database Supabase pada 11 Des 2026.

#### Langkah 14. `feat/kelola-tugas`

- [x] PATCH dan DELETE `/api/assignments/[id]` dengan cek pemilik
- [x] Ganti dan hapus lampiran tugas; hapus berkas di penyimpanan saat tugas dihapus (pastikan lampiran tidak dipakai tugas lain)
- [x] Ubah tenggat. Tugas yang sudah ada kirimannya hanya bisa dinonaktifkan
- [x] Tombol Ubah tugas, Nonaktifkan/Aktifkan tugas, dan Hapus tugas di `/teacher/assignments/[id]`; kelompok "Tugas nonaktif" di daftar guru. Form buat dan ubah memakai komponen yang sama (`src/app/teacher/assignments/assignment-form.tsx`)
- [x] Setelah ada pengumpulan, nilai maksimal dan cara pengumpulan tetap bisa diubah: nilai maksimal tidak boleh di bawah nilai tertinggi yang sudah diberikan, persentase di rekap dihitung ulang, jawaban yang sudah masuk tetap sah. Tanda Terlambat menyesuaikan tenggat yang dimundurkan (KT-25)

Uji: UJ-30.

Hasil: 74 uji API di build produksi lulus: tanpa login 401; siswa, orang tua, admin, dan guru lain 403; isian tidak valid dan tenggat baru yang sudah lewat 400; tenggat dimundurkan 2 hari langsung terlihat siswa (UJ-30); setelah ada pengumpulan, hapus tugas 409; nilai 45 dari 60 (75) tetap 45 saat nilai maksimal diubah ke 90 dan persentase di rekap siswa menjadi 50, nilai maksimal di bawah 45 ditolak 400 tanpa menyimpan apa pun; jenis Teks+Berkas diubah ke Teks: kiriman ulang tidak membawa berkas lama; 12 kali penilaian dan perubahan nilai maksimal bersamaan selalu menghasilkan data yang cocok; tugas nonaktif hilang dari daftar siswa dan menolak kiriman (404), jawaban lama tetap terlihat guru; lampiran lama terhapus saat diganti kecuali masih dipakai tugas lain; 15 kali hapus dan kirim bersamaan serta 15 kali ubah jenis dan kirim bersamaan tidak pernah meninggalkan data setengah jadi. Alur kirim ulang, berkas, dan penilaian dari langkah 11 sampai 13 diulang (16 uji) dan tetap lulus. Di browser 38 pemeriksaan lulus (1280 px, dan 360 px dalam dua bahasa), termasuk nilai yang lebih tinggi diberikan dari tab lain ketika form ubah sedang terbuka, siswa yang mengumpulkan ketika dialog hapus terbuka, dan koneksi putus.

#### Langkah 15. `feat/api-orang-tua`

Butuh: KT-23 (sudah diputuskan).

- [x] Helper cek `ParentStudent` (`src/lib/parent.ts`): data anak orang lain, id yang tidak ada, dan id tidak valid 403
- [x] Endpoint `/api/parent/children`, beserta `/progress`, `/assignments`, dan `/grades` per anak. Rumus rata-rata dan ketuntasan di `src/lib/progress.ts`, dipakai juga oleh rekap nilai siswa
- [x] KT-23 diputuskan 12 Des 2026: satu orang tua boleh punya banyak anak, satu anak boleh punya beberapa akun orang tua (tanpa ubah skema)

Uji: UJ-63.

Hasil: 122 uji API di build produksi lulus: tanpa login 401; siswa, guru, dan admin 403; orang tua tetap 403 di `/api/assignments`, `/api/grades`, `/api/quizzes`, dan `/api/student/materials` (UJ-77); `parent1` melihat `student1` dan `student8`; data `student2`, `student10`, id acak, dan id tidak valid 403 (UJ-63); POST dan DELETE 405. Jumlah materi, kuis sudah/belum, daftar dan status tugas, nilai, serta rata-rata sama persis dengan yang dilihat `student1` sendiri, dicek tiga kali (awal, setelah data tugas diubah, setelah kuis habis waktu). 3 dari 4 tugas dikumpulkan menghasilkan ketuntasan 75 dengan satu tugas belum dikumpulkan dan tugas nonaktif tidak dihitung (UJ-65). Umpan balik tugas sama dengan yang tersimpan (UJ-66). Kuis yang waktunya habis langsung dinilai dan terhitung sudah dikerjakan. `parent2` yang ditautkan ke `student1` ikut bisa melihat, dan langsung 403 setelah tautan dicabut. Orang tua tanpa anak mendapat daftar kosong (dasar UJ-64). Kelas tanpa tugas dan anak tanpa nilai menghasilkan `null`, bukan 0.

#### Langkah 16. `feat/dashboard-orang-tua`

- [x] Halaman `/dashboard/parent` menggantikan halaman sementara dari langkah 2
- [x] Pemilih anak (`?child=<id>`, hanya tampil bila anak lebih dari satu) dan ringkasan: kelas, blok fokus berisi tugas yang belum dikumpulkan, ketuntasan, dan nilai terbaru (DESIGN.md 5.3), lalu materi, kuis sudah dari total, rata-rata nilai. Menu sidebar orang tua saat itu masih Beranda saja (menu Tugas dan Nilai serta tombol "Lihat nilai anak" sudah ditambah di langkah 17)
- [x] Keadaan kosong "Belum ada anak terhubung", memuat, dan galat, ditambah pesan untuk id anak yang tidak tertaut

Uji: UJ-60, UJ-62, UJ-63, UJ-64.

Hasil: diuji di browser pada 1280, 390, dan 320 px dalam dua bahasa, tanpa geser ke samping dan tanpa galat di konsol. `parent1` melihat dua anak dan bisa berpindah anak (UJ-60). Ringkasan Muhammad Rafi Alfarizi (`student1`, VII-A): 1 dari 3 tugas dikumpulkan (33%), nilai terbaru "Laporan Pengukuran Benda di Rumah" 85, 5 materi, 0 dari 2 kuis, rata-rata 85, sama dengan dasbor `student1` sendiri (UJ-62). Id `student2` di URL menampilkan "Siswa ini tidak terhubung ke akun Anda." tanpa data, dan API-nya 403 (UJ-63). Akun orang tua sementara tanpa anak melihat "Belum ada anak terhubung, hubungi admin." lalu akunnya dihapus lagi (UJ-64). Daftar anak, ringkasan, dan nilai yang gagal dimuat menampilkan pesan, dan tombol Muat ulang memuat datanya kembali (diklik dan dicek). Nama anak sepanjang 41 huruf turun ke baris kedua di pemilih anak tanpa menggeser halaman di 320 px. Tanpa login dialihkan ke halaman login, siswa dialihkan ke dasbornya sendiri.

#### Langkah 17. `feat/orang-tua-tugas-nilai`

- [x] Menu Tugas (`/parent/assignments`): status belum dikumpulkan, tepat waktu, terlambat, dinilai, beserta persentase ketuntasan; tugas lewat tenggat yang belum dikumpulkan di kelompok paling atas dan berwarna merah
- [x] Menu Nilai (`/parent/grades`): riwayat nilai tugas dan kuis per mapel, umpan balik guru, rata-rata, ditambah pilihan mapel (disetujui pemilik proyek 13 Des 2026)
- [x] Tombol "Lihat nilai anak" di blok teal Beranda; pilihan anak terbawa antarhalaman (alamat `?child=`, lalu anak terakhir yang dibuka)

Uji: UJ-63, UJ-64, UJ-65, UJ-66.

Hasil: diuji di browser pada 1280, 390, dan 320 px dalam dua bahasa, tanpa geser ke samping dan tanpa galat di konsol. Label status per tugas di halaman orang tua sama persis dengan halaman tugas siswa untuk `student3` (Dikumpulkan 9 Des 2026, Terlambat, Belum dinilai) dan `student4` (Lewat tenggat, tampil merah di kelompok paling atas) (UJ-65). Nilai, rata-rata, dan umpan balik guru `student1` sama dengan rekap nilainya sendiri (UJ-66). Dengan nilai Matematika sementara (dihapus lagi setelah uji), pilihan mapel menampilkan satu mapel saja, sedangkan rata-rata di kepala halaman tetap dari semua mapel; nama mapel yang tidak dikenal diabaikan. Diklik: tombol "Lihat nilai anak" membuka nilai anak yang sedang dipilih, menu Tugas, pemilih anak dan mapel, Muat ulang setelah API tugas dan nilai digagalkan, dan "Tampilkan anak saya". Anak yang dibuka di Beranda tetap terpilih setelah pindah lewat menu. Id `student2` di alamat ditolak tanpa data, API-nya 403 (UJ-63); akun orang tua sementara tanpa anak melihat "Belum ada anak terhubung, hubungi admin." di kedua halaman, lalu dihapus (UJ-64). Tanpa login dialihkan ke halaman masuk; siswa dan guru dialihkan ke dasbornya. Setelah anak diganti lewat keyboard, fokus tetap di pemilih anak dan data langsung berganti tanpa sempat menampilkan data anak sebelumnya. Umpan balik guru yang berisi alamat web panjang tetap di dalam kolomnya di 320 px. Tugas yang sudah dikumpulkan kini berlabel "Tepat waktu" atau "Terlambat" di halaman orang tua dan halaman tugas siswa (daftar dan detail), sesuai status "dikumpulkan tepat waktu" di skripsi.

#### Langkah 18. `fix/cascade-hapus`

Keputusan: KT-26 a), diputuskan pemilik proyek 13 Des 2026. Data yang sudah punya data belajar hanya bisa dinonaktifkan; hapus permanen hanya untuk data yang masih kosong.

- [x] Ganti 19 relasi `onDelete: Cascade` dan 2 relasi `SetNull` (guru penilai pengumpulan, opsi jawaban kuis) menjadi `Restrict` (21 relasi: materi, tugas, dan kuis ke mapel, kelas, dan guru; pengumpulan ke siswa, tugas, kuis, dan guru penilai; jawaban kuis ke soal dan opsi; nilai ke siswa, mapel, tugas, kuis, dan guru; mapel ke kelas). `SetNull` tetap untuk guru pengampu mapel
- [x] Aturan: data yang sudah punya turunan hanya bisa dinonaktifkan, dan hapus permanen dibalas 409. `isDeleteBlocked` (`src/lib/delete-guard.ts`) mengubah penolakan basis data menjadi 409; sudah dipasang sebagai jaring pengaman di hapus tugas dan kuis, di API hapus kelas (langkah 19) dan mapel (langkah 20), dan API hapus akun (langkah 21)
- [x] Seed tetap jalan (urutan pengosongannya sudah dari anak ke induk)

Hasil: diuji di basis data uji terpisah (`elearning_portal_b13`, dihapus setelah uji) dan di basis data lokal. Dengan skema lama, menghapus kelas VII-A ikut menghapus 2 nilai, 4 pengumpulan, 6 materi, dan 3 tugas; dengan skema baru basis data menolak (P2003) dan semua jumlah tetap. Hapus kelas VII-A, mapel IPA VII-A, akun `teacher1`, dan akun `student1` ditolak. Yang tetap bisa dihapus: kelas kosong, akun orang tua (tautan ke anak ikut hilang, akun anak tetap), siswa dan guru yang belum punya data (di basis data, mapel yang diampu guru itu tetap ada tanpa guru; sejak langkah 21 API menolak menghapus guru yang masih mengampu mapel, KT-28). Seed dijalankan dua kali berturut-turut di basis data uji tanpa galat. API di server lokal: hapus tugas yang sudah dikumpulkan 409 `has_submissions`; tugas dan kuis baru bisa dihapus (200), soal kuis yang belum dikerjakan bisa diganti (200); kuis yang sudah mulai dikerjakan 409 `has_attempts`; tugas atau kuis yang dirujuk nilai tanpa pengumpulan 409, bukan 500, dan nilainya tetap ada. Data uji dihapus lagi. Kelas yang masih punya mapel juga ditolak (mapel ke kelas Restrict), jadi mapel yang masih kosong dihapus lebih dulu. Catatan: kelas yang berisi siswa tetapi belum punya mapel maupun konten masih bisa dihapus oleh basis data (relasi siswa-kelas M:N implisit Prisma selalu Cascade), jadi API hapus kelas di langkah 19 wajib menolaknya.

#### Langkah 19. `feat/admin-kelas`

Keputusan: KT-07 a) (9 Des 2026).

- [x] Halaman `/admin/classes` dan API CRUD kelas. Tingkat di luar 7, 8, 9 ditolak 400
- [x] Hapus kelas yang masih punya siswa, mapel, atau data belajar ditolak 409. Siswa dihitung di aplikasi karena relasi M:N implisit Prisma tidak bisa Restrict: kunci baris kelas (`SELECT ... FOR UPDATE`) lalu hitung siswa dalam transaksi yang sama dengan hapus; sisanya `isDeleteBlocked` (KT-26)
- [x] Label tingkat tampil VII, VIII, IX (daftar kelas, pilihan tingkat, dan keterangan materi siswa yang dulu "Kelas 7")
- [x] Menu admin di sidebar: Beranda dan Kelas. Blok fokus Beranda admin mengarah ke Kelola kelas
- [x] Tambahan: tahun ajaran harus dua tahun berurutan; nama kelas yang sama di tahun ajaran yang sama ditolak 409

Uji: UJ-16, UJ-17.

Hasil: diuji di browser pada 1280, 390, dan 320 px dalam dua bahasa, tanpa geser ke samping dan tanpa galat di konsol. UJ-16: VIII-B tingkat VIII tahun 2026/2027 tersimpan dengan `gradeLevel = 8` (VIII-A sudah ada di data demo, jadi nama itu ditolak sebagai kembar). UJ-17: `gradeLevel = 6` ditolak 400 dan tidak tersimpan. Negatif lain: nama kosong, tingkat kosong atau berupa teks, tahun 2026/2028, body kosong, JSON rusak (400); id bukan UUID atau tidak ada (404); tanpa login 401; guru 403; halaman `/admin/classes` untuk guru dan siswa dialihkan ke dasbornya, tanpa login ke halaman masuk. Hapus VII-A dijawab 409 beserta jumlahnya (4 siswa, 10 mapel, 11 materi, tugas, dan kuis); kelas berisi satu siswa tanpa mapel juga 409 dan siswanya tetap terdaftar. Dinonaktifkan sementara, VII-A hilang dari pilihan kelas guru dan muncul lagi setelah diaktifkan. Diklik di browser: tambah kelas (form kosong, tahun salah, berhasil), nama kembar, ubah nama, nonaktifkan dan aktifkan lagi (baris pindah kelompok), hapus lewat dialog konfirmasi dan lewat keyboard, batal hapus, kelas yang tiba-tiba punya mapel sebelum dihapus (pesan 409 di dialog lalu daftar dimuat ulang), galat memuat dengan Muat ulang, dan keadaan kosong. Fokus kembali ke tombol pembuka atau ke baris kelas yang diubah, juga setelah baris pindah kelompok; setelah kelas dihapus fokus pindah ke "Tambah kelas". Perbaikan dari review multi-agen, diuji ulang: nama kelas dibandingkan persis tanpa membedakan huruf besar dan kecil (`VII_A`, `REV%`, dan nama berisi `\` tidak lagi dianggap kembar atau lolos ganda, nama berakhiran `\` tidak lagi 500); PATCH mengunci baris kelas dulu, jadi ubah dan hapus bersamaan dijawab 200 atau 404 (bukan 500) dan dua PATCH sebagian tidak bisa sama-sama lolos cek kembar (30 kali uji bersamaan, tanpa kelas kembar); karakter UTF-16 rusak di nama ditolak 400. Form ubah hanya mengirim field yang diganti, jadi perubahan dari tab lain tidak tertimpa saat admin hanya menonaktifkan kelas, dan simpan tanpa perubahan menutup dialog tanpa permintaan. Kelas yang ternyata sudah dihapus saat disimpan menutup dialog, menampilkan pesan, dan memindahkan fokus ke "Tambah kelas". Catatan hapus hanya menyebut jumlah yang bukan nol, tombol baris ikut menyebut tahun ajaran untuk pembaca layar, dan tingkat lama di luar VII-IX tampil apa adanya. Kelas uji dihapus lagi.

#### Langkah 20. `feat/admin-mapel`

Butuh: KT-08. Keputusan: KT-08 a) (9 Des 2026), KT-27 a) (13 Des 2026).

- [x] Halaman `/admin/subjects`: pilih kelas (`?kelas=<id>`), lalu mapel kelas itu dengan nama, deskripsi, guru pengampu, dan KKM; tambah, ubah, nonaktifkan, hapus lewat dialog
- [x] Mapel dan kelas nonaktif tidak muncul di form guru (B19), dan guru tidak bisa membuat materi, tugas, atau kuis baru untuknya (POST 403); yang sudah ada tetap tersimpan, dan tugas serta kuis tetap bisa diubah pembuatnya
- [x] Hapus mapel yang sudah punya materi, tugas, kuis, atau nilai ditolak 409 (dihitung setelah baris mapel dikunci, cadangan `isDeleteBlocked`) (KT-26)
- [x] Menu admin di sidebar: Beranda, Kelas, Mata pelajaran. Blok fokus Beranda admin mengarah ke Kelola mata pelajaran
- [x] Tambahan sesuai KT-27: guru pengampu boleh kosong, KKM 0-100 diubah admin, nama yang sama di kelas yang sama ditolak 409. Kelas mapel hanya bisa diganti selama mapel belum punya materi, tugas, kuis, atau nilai

Uji: UJ-14, UJ-15.

Hasil: diuji di browser pada 1280, 390, dan 320 px dalam dua bahasa, tanpa geser ke samping dan tanpa galat di konsol. UJ-14: Prakarya di VII-A dengan guru `teacher1` tersimpan dan langsung muncul di GET `/api/teacher/data` milik `teacher1` (IPA sudah ada di VII-A pada data demo, jadi IPA ditolak 409 sebagai kembar). UJ-15: nama kosong atau spasi saja ditolak 400 dan tidak tersimpan. Negatif lain: KKM 101, -1, 75,5, "75", dan null (400); deskripsi 501 karakter (400); kelas tidak ada atau nonaktif dan guru tidak ada atau nonaktif (400); karakter UTF-16 rusak (400); JSON rusak dan body berupa array (400); id bukan UUID atau tidak ada (404); tanpa login 401; guru dan siswa 403. PATCH: ganti guru, lepas guru, ubah KKM, ganti nama huruf besar-kecil sendiri (200); ganti nama ke IPA (409); pindah kelas mapel kosong (200), ke kelas nonaktif (400), dan mapel IPA VII-A yang punya 7 materi, tugas, atau kuis dan 2 nilai (409 `class_locked`). Guru nonaktif yang sudah tersimpan tetap boleh saat field lain diubah. Mapel dinonaktifkan langsung hilang dari pilihan `teacher1` dan POST materi untuknya 403. Hapus IPA VII-A 409 beserta jumlahnya. KKM IPA VII-A diubah ke 90 langsung terbaca di GET `/api/grades` milik `student1`, lalu dikembalikan ke 75. Uji bersamaan: 20 kali ubah dan hapus bersamaan hanya 200 atau 404; 8 tambah mapel dengan nama sama sekaligus menghasilkan satu 201 dan tujuh 409. Diklik di browser: pilih kelas, kelas tanpa mapel, tambah (form kosong, KKM 101, nama kembar, berhasil), tambah ke kelas lain (halaman pindah ke kelas itu), lepas guru dan nonaktifkan (baris pindah kelompok), simpan tanpa perubahan, pindah kelas mapel kosong, mapel berisi data (kelas terkunci, tanpa tombol hapus), Escape, batal hapus, hapus lewat keyboard, galat memuat dengan Muat ulang, keadaan tanpa kelas dengan tautan ke halaman Kelas, dan tautan Beranda admin. Fokus kembali ke tombol pembuka atau ke baris mapel yang diubah; setelah mapel dihapus fokus pindah ke "Tambah mapel". Perbaikan dari review multi-agen, diuji ulang: POST materi, kuis, dan tugas guru kini membaca mapel dan menyimpan data dalam satu transaksi dengan baris mapel terkunci (`lockWritableSubject`). Diuji dengan menahan kunci di psql: guru menyimpan lebih dulu lalu admin memindah kelas mapel kosong, hasilnya guru 201 dan admin 409 `class_locked`, materi dan mapel tetap di VII-A; admin memindah lebih dulu, tugas tersimpan di kelas baru (VIII-A) sama dengan mapelnya; admin menghapus lebih dulu, materi, kuis, dan tugas guru dijawab 403 (bukan 500); guru lebih dulu lalu admin menghapus, admin 409 `in_use`. Nama mapel dirapikan sebelum dibandingkan (spasi ganda, NBSP, zero-width, soft hyphen), jadi `IPA` dengan zero-width dan `Bahasa  Arab` ditolak 409 sebagai kembar dan nama tersimpan rapi. Di form, kelas atau guru yang menjadi nonaktif saat dialog terbuka tampil "(nonaktif)" sesuai yang dikirim, dan kelas yang terhapus kembali ke "Pilih kelas". Setelah 409 `class_locked` pilihan kelas langsung terkunci, tombol hapus hilang, dan simpan berikutnya hanya mengirim KKM yang diubah. KKM satu digit tampil 5, bukan 05. Saat semua kelas nonaktif, tombol "Tambah mapel" disembunyikan dan halaman menampilkan catatan dengan tautan ke halaman Kelas (390 dan 320 px tanpa geser ke samping). Data uji dihapus lagi.

#### Langkah 21. `feat/admin-akun`

Keputusan (14 Des 2026): KT-12 b) tanpa kolom NIP, NIS/NISN, dan telepon; KT-18 a) kelas wajib saat membuat siswa; KT-22 a) semua akun dibuat admin; admin boleh mereset kata sandi lewat form ubah. KT-28 a) aturan form dan hapus akun, dikonfirmasi 14 Des 2026 dengan kata sandi bebas.

- [x] Halaman `/admin/users` dengan tab Guru, Siswa, Orang tua (`?peran=guru`, `siswa`, `orangtua`), menu Akun pengguna, dan blok fokus Beranda admin ke Kelola akun
- [x] Tambah akun (kata sandi di-hash bcrypt cost 12), email kembar 409 tanpa membedakan huruf besar dan kecil, field kosong 400, ubah akun, reset kata sandi (sesi lama berakhir), nonaktifkan akun, cari nama atau email
- [x] Siswa wajib dipilihkan kelas aktif. Pindah kelas lewat form ubah mengganti kelas siswa; saring siswa per kelas
- [x] Hapus akun guru atau siswa yang sudah punya data belajar ditolak 409 (dihitung setelah baris akun dikunci, cadangan `isDeleteBlocked`); guru yang masih mengampu mapel juga ditolak; akun orang tua boleh dihapus (KT-26). Form hapus menyebut tautan orang tua-anak yang ikut terhapus
- [x] Tambahan dari review: rekap nilai guru menampilkan kelas mapel tempat nilai diperoleh (bukan kelas siswa sekarang), dan kunci baris guru saat menetapkan guru pengampu hanya mengunci akun (`FOR SHARE OF u`) supaya hapus akun guru tidak deadlock

Uji: UJ-05 s.d. UJ-10, UJ-44.

Hasil: 83 pemeriksaan API lolos: 401 tanpa login, 403 untuk guru dan siswa, 400 per field (termasuk NUL, surrogate tunggal, kata sandi kosong dan 74 byte), 409 email kembar (juga `TEACHER1@School.com` dan empat permintaan bersamaan dengan email sama: satu 201, tiga 409), 404 untuk akun admin, aturan hapus, dan tautan orang tua yang ikut terhapus. Uji tambahan sesudah review: reset kata sandi langsung memutus sesi lama (401) sedangkan ubah nama tidak; hapus guru bersamaan dengan kueri kunci guru tidak lagi deadlock (kueri lama 4 dari 4 deadlock, kueri baru 0 dari 6) dan balapan tambah mapel dengan hapus akun lewat API selalu 201/409 atau 400/200, tidak pernah 500; rekap nilai `teacher1` tetap menulis VII-A untuk nilai `student1` setelah ia dipindah ke VIII-A. Browser pada 1280, 390, dan 320 px dalam dua bahasa, tanpa geser ke samping dan tanpa galat di konsol, termasuk email 60 karakter di pesan dan dialog hapus pada 320 px. UJ-05: "Guru IPA" tersimpan dan langsung bisa login. UJ-06: "Email teacher1@school.com sudah terdaftar. Pakai email lain." UJ-07: nama diubah dan akun dinonaktifkan, login ditolak dan sesi yang terbuka berakhir. UJ-08: siswa baru di VII-A hanya melihat materi dan tugas VII-A. UJ-09: "Kelas wajib dipilih." dan tidak tersimpan. UJ-10: dipindah ke VIII-A (data demo tidak punya VII-B) dan sesi yang sama langsung hanya melihat materi VIII-A. UJ-44: siswa yang dinonaktifkan dari halaman akun tidak bisa login, lalu bisa lagi setelah diaktifkan. Semua akun uji dihapus lagi; data demo tetap 10 guru, 10 siswa, 10 orang tua, 30 mapel, 11 tautan.

#### Langkah 22. `feat/admin-tautan-orang-tua`

Keputusan (14 Des 2026): KT-29 a) akun orang tua boleh dibuat tanpa anak lalu dihubungkan kemudian; KT-29 b) siswa nonaktif juga boleh dihubungkan.

- [x] Bagian Anak yang terhubung di form tambah dan ubah akun orang tua: daftar anak dengan kelasnya dan tombol Lepas, pilihan siswa yang dikelompokkan per kelas, dan tombol Tambahkan anak. Perubahan baru tersimpan saat Simpan, jadi Batal membatalkan semuanya
- [x] API: `studentIds` di POST `/api/admin/users`, `linkStudentIds` dan `unlinkStudentIds` di PATCH `/api/admin/users/[id]` (berisi perubahan saja, supaya perubahan admin lain tidak tertimpa), semuanya dalam satu transaksi dengan perubahan akun lainnya
- [x] Hubungkan dan putuskan orang tua dengan satu atau lebih anak. Tautan ganda ditolak (API 409 `already_linked`, form "Sudah terhubung"): siswa yang sudah terhubung tidak bisa dipilih di form, dan bila admin lain menghubungkannya lebih dulu, form menampilkan "Sudah terhubung: nama" lalu memuat ulang daftar anak
- [x] Kunci baris akun orang tua (FOR UPDATE) dan akun siswa (FOR SHARE) supaya permintaan bersamaan tidak membuat tautan ganda dan siswa yang sedang dihapus tidak bisa dihubungkan
- [x] Baris orang tua menampilkan nama anak (dua nama, sisanya dihitung), dan pencarian di tab Orang tua juga mencocokkan nama anak
- [x] Beranda admin tidak lagi menampilkan bagian halaman yang belum dibangun, karena penghubungan orang tua adalah halaman terakhir di daftar itu
- [x] Tambahan dari review: bila daftar akun gagal dimuat ulang saat form terbuka, form memakai daftar terakhir yang berhasil dan menampilkan "Muat ulang daftar siswa", jadi anak yang belum disimpan tidak terbuang diam-diam; pesan dari server (mis. "Sudah terhubung") didahulukan dari "Pilih siswa dulu."; tombol diberi objek ("Tambahkan anak")

Uji: UJ-11 s.d. UJ-13. Uji ujung ke ujung: admin membuat siswa dan orang tua, menautkan keduanya, lalu orang tua login dan melihat anaknya.

Hasil: 80 pemeriksaan API lolos. Tanpa login 401; siswa, guru, dan orang tua 403. Orang tua tanpa anak dan dengan daftar kosong tersimpan (KT-29 a), dan siswa nonaktif bisa dihubungkan (KT-29 b). Ditolak 400: id guru, id orang tua, UUID acak, bukan UUID, id kembar, 51 id, angka, NUL, daftar berupa teks atau null, id yang sama di daftar hubungkan dan lepas, serta PATCH daftar anak pada akun guru atau siswa (POST akun guru atau siswa mengabaikan `studentIds`, sama seperti `classId` pada guru); akun admin 404. UUID huruf besar diterima dan disimpan huruf kecil. UJ-11: orang tua baru dengan `student1` langsung bisa login, hanya melihat `student1`, dan ditolak 403 untuk `student2`. UJ-12: `parent1` - `student1` dikirim lagi dijawab 409 `already_linked` dan tetap satu baris; bila digabung dengan ganti nama dan anak baru, tidak ada yang tersimpan. UJ-13: setelah tautan dilepas, sesi `parent1` yang sedang terbuka langsung tidak melihat `student1` dan ketiga endpoint anak dijawab 403, sedangkan orang tua lain `student1` tidak terpengaruh; dihubungkan lagi, akses kembali. Hubungkan dan lepas dalam satu permintaan berhasil. Balapan: lima permintaan bersamaan untuk pasangan yang sama menghasilkan satu 200, empat 409, dan satu baris; hubungkan bersamaan dengan hapus siswa selalu (200, 200) atau (400, 200), dan bersamaan dengan hapus orang tua selalu (200, 200) atau (404, 200), tidak pernah 500 dan tanpa tautan yatim. Uji ujung ke ujung: siswa dan orang tua baru dibuat, dihubungkan, lalu orang tua login dan melihat anaknya di VII-A. Uji langkah 21 diulang dan tetap lolos. Di browser pada 1280, 390, dan 320 px dalam dua bahasa, tanpa geser ke samping dan tanpa galat di konsol. Tambahkan anak tanpa memilih menampilkan "Pilih siswa dulu." dan fokus ke pilihan siswa. Siswa yang dipilih pindah ke daftar dan di pilihan menjadi "(sudah dipilih)". Lepas memindahkan fokus ke tombol Lepas berikutnya atau ke pilihan siswa, dan Batal tidak menyimpan apa pun. UJ-12 di form: `student1` dan `student8` tampil "(sudah terhubung)" di pilihan `parent1`. Admin lain menghubungkan anak yang sama saat form terbuka: muncul "Sudah terhubung: Aisyah Putri Ramadhani. ...", lalu simpan lagi berhasil. Siswa yang dihapus saat form terbuka: "Akun siswa sudah dihapus: ...". Tombol Lepas 44 x 44 px. Review independen (server, UI, dokumen, masing-masing diverifikasi ulang) tidak menemukan masalah di server; dua bug form dan beberapa ketidakcocokan dokumen diperbaiki lalu diuji ulang: dengan GET daftar akun dipaksa gagal sesudah 409, daftar anak tetap utuh, pesan muat ulang muncul, dan setelah dimuat ulang anak ketiga yang belum disimpan ikut tersimpan; "Sudah terhubung" tampil walaupun sebelumnya ada "Pilih siswa dulu.". Semua akun uji dihapus lagi; data demo tetap 10 guru, 10 siswa, 10 orang tua, dan 11 tautan.

#### Langkah 23. `feat/admin-statistik`

Keputusan (14 Des 2026): KT-15 b) halaman analitik tidak dibuat; penggantinya angka ringkas di Beranda admin.

- [x] API GET `/api/admin/stats` (hanya admin): jumlah akun guru, siswa, dan orang tua, jumlah kelas, dan jumlah mapel, masing-masing dipisah aktif dan nonaktif. Akun admin tidak dihitung. Kelima angka dibaca dalam satu transaksi REPEATABLE READ supaya berasal dari keadaan database yang sama
- [x] Blok fokus Beranda admin berisi jumlah akun guru, siswa, dan orang tua (angka besar mustard DM Mono) dengan tombol Kelola akun. Jumlah akun mencakup akun nonaktif, sama seperti kalimat pembuka halaman Akun pengguna, dan akun nonaktif disebut terpisah di bawah angkanya ("2 nonaktif")
- [x] Di bawah blok fokus, bagian Kelas dan mata pelajaran: baris Kelas dan baris Mata pelajaran dengan jumlah aktif dan nonaktif, masing-masing mengarah ke Kelola kelas dan Kelola mapel
- [x] Keadaan memuat (kerangka blok dan daftar), galat (pesan dan tombol Muat ulang), dan kosong (bila belum ada akun guru, siswa, atau orang tua, blok fokus menampilkan kalimat itu beserta langkah awal; kelas dan mapel kosong ditulis "Belum ada kelas" dan "Belum ada mata pelajaran")

Hasil: 36 pemeriksaan API lolos. Tanpa login 401; guru, siswa, dan orang tua 403; POST 405. Angka admin sama persis dengan hitungan langsung di database (data demo: 10 guru, 10 siswa, 10 orang tua, 3 kelas, 30 mapel, semuanya aktif). Angka ikut berubah setelah guru, orang tua, kelas, dan mapel uji ditambah lalu dinonaktifkan, dan kembali seperti semula setelah data uji dihapus. Di browser pada 1280, 390, dan 320 px dalam dua bahasa: tanpa geser ke samping dan tanpa galat di konsol; ketiga tautan membuka `/admin/users`, `/admin/classes`, dan `/admin/subjects`; urutan Tab Kelola akun, Kelas, Mata pelajaran dengan garis fokus terlihat, dan Enter membuka halaman. Keadaan memuat, galat lalu Muat ulang, kosong, dan angka panjang (1290 siswa, 980 orang tua) diuji dengan memalsukan respons API di browser; angka panjang turun ke baris berikutnya di layar 320 px.

#### Langkah 24. `feat/materi-edit-hapus`

- [x] PATCH dan DELETE `/api/materials/[id]` dengan cek pembuat (guru lain 403, materi yang tidak ada 404), plus tombol Ubah materi dan Hapus materi di dialog materi guru
- [x] Form ubah memakai form tambah materi: judul, status, jenis, ringkasan, dan isi terisi dari materi tersimpan; kelas dan mapel tampil sebagai teks karena tidak bisa dipindah (sama seperti tugas dan kuis). Hanya isian yang berubah yang dikirim; simpan tanpa perubahan sama dengan Batal
- [x] Hapus permanen setelah konfirmasi "Hapus materi ini?". Materi tidak dirujuk data siswa mana pun, jadi selalu bisa dihapus
- [x] Pesan "Perubahan materi ... tersimpan." dan "Materi ... sudah dihapus." di bawah judul halaman. Setelah disimpan fokus kembali ke baris materinya (juga bila pindah antara Draf dan Sudah terbit); setelah dihapus, atau bila materi ternyata sudah dihapus dari tab lain, fokus pindah ke Tambah materi
- [x] Tambahan dari review: teks berisi surrogate UTF-16 tunggal ditolak 400 di tambah dan ubah materi (sebelumnya 500, juga di POST yang sudah ada); dialog materi membaca isi dari daftar terbaru, jadi dialog yang dibuka saat daftar dimuat ulang ikut diperbarui, tombol Ubah dan Hapus ditahan sampai data baru datang, dan dialog materi yang ternyata sudah dihapus tertutup sendiri dengan fokus ke Tambah materi; fokus tidak lagi direbut dari dialog yang dibuka sebelum daftar baru datang

Uji: UJ-24.

Hasil: 73 pemeriksaan API lolos. Tanpa login 401; siswa, orang tua, admin, dan guru lain 403; id bukan UUID, UUID acak, dan id berisi NUL 404. Ditolak 400: body kosong, hanya `subjectId`, judul kosong, spasi saja, null, 201 karakter, berisi NUL, atau angka, status dan jenis tidak dikenal, alamat `ftp:` dan `javascript:`, ringkasan 2001 karakter, isi berisi NUL, judul, ringkasan, isi, atau alamat berisi surrogate tunggal (juga di POST), JSON rusak, dan body berupa array; baris materi tidak berubah. UJ-24: judul materi Terbit di VII-A diubah dan `student1` langsung melihat judul baru; `subjectId` di body diabaikan; ringkasan dan isi bisa dikosongkan; materi yang dijadikan Draf hilang dari siswa dan muncul lagi setelah Terbit; setelah dihapus materi hilang dari daftar guru dan siswa dan barisnya tidak ada di database, lalu hapus atau ubah lagi 404. Lima kali ubah dan hapus bersamaan: tidak pernah 500 (ubah dijawab 200 atau 404) dan materi selalu terhapus. Di browser pada 1280, 390, dan 320 px dalam dua bahasa: alur ubah, batal, simpan tanpa perubahan, judul berisi spasi saja ("Judul wajib diisi."), konfirmasi hapus (Escape menutupnya), hapus, dan materi yang dihapus dari tab lain saat form terbuka; tanpa geser ke samping dan tanpa galat di konsol. Dengan daftar yang sengaja diperlambat 2,5 detik: dialog yang dibuka sebelum daftar baru datang menahan Ubah dan Hapus lalu menampilkan isi terbaru tanpa kehilangan fokus, dan materi yang sudah dihapus menutup dialognya dengan fokus ke Tambah materi. Tambah materi lewat form tetap berjalan. Data uji dihapus lagi.

#### Langkah 25. `feat/materi-video-dokumen`

Butuh: KT-09 (diputuskan 14 Des 2026: video lewat tautan saja, dokumen lewat unggah berkas saja, gambar diunggah dan tampil langsung).

- [x] Isian Tautan video di form materi jenis Video. Siswa melihat pemutar YouTube langsung di dialog materi (youtube-nocookie.com, dengan link Buka di YouTube); tautan video lain tampil dengan nama situsnya dan tombol "Buka video" ke tab baru. Tautan wajib diawali http:// atau https://
- [x] Unggah berkas materi Dokumen dan Gambar memakai helper dari langkah 13 (`storeFile`, `checkUploadedFile`) lewat POST `/api/materials/upload`, ke folder `materi/<id guru>/`. Persentase unggah tampil di tombol simpan, dan selama menyimpan form tidak bisa ditutup dan isiannya dikunci, supaya perubahan yang diketik saat mengunggah tidak hilang. Gambar ditolak di form bila berkasnya bukan gambar
- [x] Jenis materi menentukan isiannya, diperiksa di server (`planMaterialFile`): Teks tanpa berkas, Video wajib tautan, Dokumen dan Gambar wajib berkas unggahan (bukan tautan). Saat mengubah materi, berkas atau tautan yang tidak diganti tetap dipakai selama jenisnya sama; Dokumen menjadi Gambar butuh berkas baru. Materi lama berjenis Dokumen, Video, atau Gambar yang belum punya berkas tetap bisa diubah judul dan statusnya
- [x] Hapus materi (langkah 24), ganti berkas, dan ubah jenis menjadi Teks atau Video menghapus berkas lama dari penyimpanan, hanya bila berkas itu ada di folder materi milik guru tersebut dan tidak dipakai materi lain. Tautan video yang menunjuk berkas orang lain di bucket tidak pernah ikut terhapus
- [x] Label jenis PDF menjadi "Dokumen", karena materi juga menerima PowerPoint, Word, dan berkas lain (keputusan 11 Des 2026)

Uji: UJ-20, UJ-21, UJ-45.

Hasil: 90 pemeriksaan API lolos. Alamat unggah: tanpa login 401; siswa, orang tua, dan admin 403; nama berkas kosong, berisi NUL, body array, dan JSON rusak 400; berkas guru masuk folder `materi/<id guru>/` dengan nama yang aman. Ditolak 400 pada isian yang tepat (`filePath` atau `fileUrl`) dan tidak ada baris tersimpan: Dokumen atau Gambar tanpa berkas, Dokumen dengan tautan, Video tanpa tautan, Video dengan berkas, tautan `javascript:` dan `ftp:`, tautan lebih dari 2000 karakter atau berisi surrogate tunggal, Teks dengan tautan atau berkas, berkas yang tidak ada, berkas dari folder guru lain, alamat dengan `..`, alamat berisi NUL atau surrogate, alamat di folder tugas, dan berkas 0 byte. UJ-20: PDF diunggah, materi Terbit berjenis Dokumen tampil di `student1` dan berkasnya terbuka (200, `application/pdf`, isi sama). UJ-21: materi Video YouTube tampil di `student1` dengan tautannya. Mengubah judul atau mengirim jenis yang sama mempertahankan berkas; Dokumen menjadi Gambar tanpa berkas baru, melepas berkas Dokumen, dan berkas guru lain ditolak 400 dan materinya tidak berubah. Mengganti berkas, mengubah jenis menjadi Teks, dan menghapus materi menghapus berkas lamanya dari penyimpanan; tautan video ke berkas guru lain dan ke berkas yang masih dipakai materi lain tidak ikut terhapus. Empat ubah dan hapus bersamaan: tidak pernah 500, materi dan berkasnya terhapus. 21 contoh tautan YouTube (watch, youtu.be, shorts, live, embed, dengan waktu mulai) dikenali, dan tautan lain (playlist, domain mirip, `javascript:`) tidak di-embed. Di browser pada 1280, 390, dan 320 px dalam dua bahasa: form menampilkan pesan per isian dan memindah fokus ke isian itu (berkas wajib, tautan kosong, tautan tanpa http, berkas bukan gambar), persentase unggah tampil, materi tersimpan dengan label jenis yang benar, berkas saat ini tampil saat mengubah dan hilang bila jenis diganti, berkas pengganti tersimpan dan fokus kembali ke baris materinya. Di halaman `student1` (UJ-45): dokumen dibuka lewat Buka dokumen (200, `application/pdf`), pemutar YouTube dimuat (200) dan mengisi lebar dialog dengan rasio 16:9, tautan video lain dibuka lewat Buka video, gambar tampil langsung; semua tombol dan link setinggi 44 px dan membuka tab baru dengan `noopener`. Saat unggahan sengaja diperlambat, semua isian terkunci, Escape tidak menutup form, dan materi tersimpan; saat unggahan diputus, pesan tampil dengan berkas tetap terpilih. Berkas pengganti yang dilepas mengembalikan berkas tersimpan. Materi lama tanpa berkas bisa diubah judulnya. Tanpa geser ke samping dan tanpa galat di konsol. Data dan berkas uji dihapus lagi. Catatan: alamat berkas publik di-cache CDN Supabase, jadi berkas yang sudah dihapus masih bisa terbuka sebentar lewat alamat lamanya bila pernah dibuka sebelumnya.

#### Langkah 26. `chore/rapikan-repo`

Bisa dikerjakan kapan saja.

- [x] ESLint mengabaikan `.kilo/` (B26), supaya `npm run lint` tidak bergantung pada isi worktree lokal. `eslint src` sudah 0 error dan 0 warning sejak langkah 4
- [x] Tambah `.env.example` (dan pengecualiannya di `.gitignore`)
- [x] Hapus sisa teks "elementary" di README dan "Sekolah Dasar" di PROJECT_INFO.md. Keduanya ditulis ulang karena cara menjalankan, akun demo, versi, dan klaim keamanannya tidak sesuai dengan aplikasi
- [x] Hapus `elearning-portal.zip` dari `master` (B12)
- [x] Perbarui angka lint di AGENTS.md

#### Langkah 27. `docs/hasil-uji-black-box`

- [x] Jalankan UJ-01 s.d. UJ-79 di Chrome dan Firefox, lalu isi kolom Hasil yang Didapat dan Kesimpulan untuk Bab 4 ([HASIL-UJI.md](HASIL-UJI.md))
- [x] Ukur NFR-07 dan NFR-08, uji di Firefox, serta di lebar 1920 px
- [x] Uji manual di Edge (Windows 10/11) dan Chrome (Android) oleh pemilik repo, isi tabel HASIL-UJI.md bagian 6
- [x] Sinkronkan status akhir di SRS, PRD, dan dokumen ini

## 7. Keputusan

### 7.1 Sudah diputuskan

| Tanggal | Keputusan |
|---|---|
| 9 Des 2026 | KT-01 hanya pilihan ganda. KT-02 nilai maksimum kuis 100 tanpa bobot soal. KT-07 tingkat kelas hanya 7/8/9. KT-08 mapel dibuat per kelas. KT-10 refleksi materi dihapus. KT-16 sesi paling lama 8 jam dan status akun dicek setiap akses. Izin menjalankan `db:seed` (database hanya berisi data demo) |
| 9 Des 2026 | KT-03 nilai disimpan bulat di `score`, 2 desimal di `Grade.percentage` dan itu yang ditampilkan. KT-04 kuis hanya sekali dikerjakan. KT-14 `Grade` untuk rekap, `Submission` untuk detail. KT-20 hitung mundur dan kirim otomatis, toleransi server 60 detik; jawaban tersimpan di server setiap dipilih dan dinilai bila waktu habis tanpa dikirim. KT-21 kuis yang sudah dikerjakan terkunci, hanya bisa dinonaktifkan |
| 9 Des 2026 | KT-13 KKM dipakai, disimpan per mapel. Belum ada angka nasional (KKM/KKTP ditetapkan tiap sekolah), jadi semua mapel diisi 75 sebagai angka sementara sampai sekolah memberi angka resmi. Nilai huruf A/B/C/D tidak dipakai |
| 10 Des 2026 | Penilaian tugas: guru boleh mengubah nilai dan umpan balik yang sudah diberi (rekap ikut berubah). Umpan balik opsional, nilai wajib |
| 10 Des 2026 | KT-05 tugas yang dikirim setelah tenggat tetap diterima dan ditandai Terlambat. KT-06 siswa boleh mengirim ulang (menimpa jawaban lama) selama tugas belum dinilai. KT-19 tugas Teks+Berkas cukup diisi salah satu; langkah 11 hanya teks, berkas menyusul di langkah 13 |
| 11 Des 2026 | KT-09 berkas disimpan di Supabase Storage, satu bucket publik `berkas` untuk tugas dan materi. Untuk saat ini tanpa batas jenis dan ukuran dari portal (paket gratis Supabase membatasi 50 MB per berkas). Materi juga menerima PPT dan dokumen sejenis |
| 11 Des 2026 | KT-24 guru bisa melampirkan satu berkas pada tugas (tidak diatur skripsi, tambahan atas permintaan pemilik repo) |
| 11 Des 2026 | KT-25 tugas yang sudah dikumpulkan siswa tidak bisa dihapus, hanya dinonaktifkan |
| 12 Des 2026 | KT-23 satu orang tua boleh terhubung ke banyak anak, dan satu anak boleh punya beberapa akun orang tua. Skema `ParentStudent` tidak berubah |
| 12 Des 2026 | KT-25 nilai maksimal dan cara pengumpulan tetap bisa diubah setelah ada pengumpulan. Angka nilai yang sudah diberikan tetap dan persentasenya dihitung ulang; nilai maksimal tidak boleh di bawah nilai tertinggi yang sudah diberikan. Jawaban yang sudah masuk tetap sah. Tenggat yang dimundurkan menghapus tanda Terlambat, tenggat yang dimajukan tidak menambahnya |
| 13 Des 2026 | KT-26 data induk (guru, siswa, kelas, mapel, tugas, kuis) yang sudah punya data belajar tidak bisa dihapus, hanya dinonaktifkan; hapus permanen hanya untuk data yang masih kosong. KT-27 guru pengampu mapel boleh kosong, admin mengubah KKM 0-100 di form mapel, nama mapel yang sama di kelas yang sama ditolak |
| 13 Des 2026 | Halaman Nilai anak diberi pilihan mapel (`?mapel=`). Tidak diatur skripsi, ditambahkan atas persetujuan pemilik proyek (FR-ORT-04) |
| 14 Des 2026 | KT-12 b) profil tanpa NIP, NIS/NISN, dan telepon, sesuai ERD skripsi. KT-18 a) kelas wajib dipilih saat membuat siswa. KT-22 a) semua akun dibuat admin, tanpa pendaftaran mandiri. Admin boleh mereset kata sandi akun lain lewat form ubah (kosong berarti tidak diganti). Kata sandi bebas asal tidak kosong, tanpa panjang minimal (batas teknis bcrypt 72 byte tetap). KT-28 a) email disimpan huruf kecil dan login tidak membedakan huruf besar dan kecil, reset kata sandi memutus sesi lama, guru yang masih mengampu mapel tidak bisa dihapus, akun admin tidak tampil di halaman akun, pindah kelas mengganti seluruh kelas siswa |
| 14 Des 2026 | KT-29 a) akun orang tua boleh dibuat tanpa anak lalu dihubungkan kemudian. KT-29 b) siswa nonaktif juga boleh dihubungkan ke orang tua, ditandai nonaktif di pilihan siswa |
| 14 Des 2026 | KT-09 untuk materi: video hanya lewat tautan (YouTube diputar di halaman, tautan lain dibuka di tab baru), dokumen hanya lewat unggah berkas, gambar diunggah dan tampil langsung |
| 14 Des 2026 | KT-15 b) halaman analitik admin tidak dibuat. Penggantinya angka ringkas di Beranda admin dari database: jumlah akun guru, siswa, dan orang tua, jumlah kelas, dan jumlah mapel, masing-masing dengan jumlah nonaktif |
| 16 Des 2026 | KT-11 a) bahasa awal Indonesia. Perubahan schema tetap memakai `prisma db push` tanpa folder migrasi (keterbatasan NFR-11). `elearning-portal.zip` dihapus dari `master` (B12) |
| 16 Des 2026 | KT-17 halaman utama tampil paling lama 3 detik pada koneksi biasa. Browser: Chrome, Firefox, dan Edge versi terbaru. Sistem operasi: Windows 10/11 dan Android. Safari dan macOS tidak termasuk |
| 16 Des 2026 | Rata-rata nilai di halaman siswa dan orang tua ditampilkan paling banyak dua desimal (83,33), sama seperti nilainya (KT-03). Sebelumnya dibulatkan |
| 16 Des 2026 | KT-09 jenis berkas dibatasi ke PDF, DOC/DOCX, PPT/PPTX, dan JPG/PNG untuk jawaban tugas, lampiran tugas, dan materi (menggantikan "tanpa batas jenis" dari 11 Des 2026). Berkas yang sudah tersimpan dibiarkan |
| 17 Des 2026 | Perubahan schema memakai `prisma migrate` (folder `prisma/migrations`), menggantikan keputusan 16 Des 2026 untuk tetap memakai `prisma db push`. Edge (Windows) dan Android diuji manual oleh pemilik repo |
| 17 Des 2026 | Nama sekolah dihapus dari web dan dokumen karena sekolah penelitian mungkin berganti. Nama aplikasi disingkat dari "Science EduFun" menjadi "EduFun". Yang tampil: "EduFun", "E-learning sekolah", dan role pengguna |

### 7.2 Masih ditunggu

Tidak ada yang menghalangi. Yang perlu diisi pemilik repo sebelum dipakai sekolah:

| Dibutuhkan sebelum | Yang ditunggu |
|---|---|
| Bab 4 dikumpulkan | Versi Windows, Android, Edge, dan Chrome yang dipakai saat uji manual ([HASIL-UJI.md](HASIL-UJI.md) bagian 6) |
| Dipakai sekolah | Nama sekolah, KKM resmi tiap mapel, dan kata sandi baru untuk akun demo |

## 8. Hasil uji black box saat ini

Semua 79 skenario di SRS bagian 8 dijalankan ulang 16 Des 2026 di Chrome 154 dan Firefox 161 dengan hasil yang sama:

- **Valid (79):** semua skenario. UJ-50, yang sebelumnya valid sebagian, sekarang valid penuh: `.exe` ditolak di form dan di API, berkas di atas 50 MB ditolak dengan pesan ukuran (`feat/batasi-jenis-berkas`). UJ-32, yang dulu dicatat lulus sebagian, sekarang valid: pesan API tetap berbahasa Inggris, tetapi guru melihat "Tambahkan minimal satu soal." di form.

Hasil tiap skenario, tangkapan layar, dan pengukuran kecepatan ada di [HASIL-UJI.md](HASIL-UJI.md).
