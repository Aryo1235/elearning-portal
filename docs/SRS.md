# Software Requirements Specification (SRS)
# EduFun Portal: Sistem E-Learning Berbasis Web

| Atribut | Isi |
|---|---|
| Versi dokumen | 1.0 |
| Tanggal | 8 Desember 2026, pembaruan terakhir 17 Desember 2026 (`feat/hapus-nama-sekolah` setelah langkah 27) |
| Status | Draf untuk ditinjau |
| Acuan format | Adaptasi IEEE 830-1998 dan ISO/IEC/IEEE 29148:2018 |
| Dasar penyusunan | Naskah skripsi (Prodi Teknologi Informasi, Universitas Bina Sarana Informatika, 2026) dan kode sumber repositori `elearning-portal` per tanggal dokumen |

Konvensi penandaan dalam dokumen ini:

- **Turunan**: kebutuhan yang tidak tertulis eksplisit di skripsi, tetapi diperlukan agar kebutuhan yang tertulis dapat berjalan.
- **[Asumsi]**: keputusan sementara penyusun karena skripsi tidak mengaturnya. Setiap asumsi perlu dikonfirmasi. Asumsi yang menentukan perilaku sistem atau kriteria uji tercatat di Lampiran A dengan ID KT dan dirujuk di tempat asumsi itu muncul. Asumsi deskriptif, yaitu batas cakupan (Bagian 1.2), karakteristik pengguna (Bagian 2.3), dan kondisi hosting (Bagian 2.6 butir 1), cukup dikonfirmasi dengan dosen pembimbing dan tidak diberi ID KT.
- **[Sesuaikan]**: bagian kode atau skema yang saat ini tidak cocok dengan skripsi dan perlu diubah.
- **[Usulan]**: nama route, endpoint, atau tabel yang belum ada di kode dan diusulkan oleh dokumen ini.
- Path file ditulis relatif terhadap root repositori. Nomor baris mengacu pada kondisi kode saat bagian itu terakhir diperbarui, jadi periksa ulang sebelum dikutip.

---

## 1. Pendahuluan

### 1.1 Tujuan Dokumen

Dokumen ini mendefinisikan kebutuhan perangkat lunak EduFun Portal secara lengkap dan dapat diuji. Dokumen dipakai untuk:

1. Acuan implementasi tahap Code Generation pada model Waterfall.
2. Acuan penyusunan diagram perancangan (Use Case, Activity, Sequence, Deployment, ERD, LRS).
3. Acuan pengujian Black Box pada Bab IV skripsi (Bagian 8 dokumen ini).
4. Catatan kesenjangan antara rancangan di skripsi dan kondisi kode saat ini.

Pembaca dokumen: penyusun skripsi, dosen pembimbing, penguji, dan pengembang.

### 1.2 Ruang Lingkup Produk

EduFun Portal adalah aplikasi e-learning berbasis web untuk sekolah. Aplikasi menyediakan distribusi materi (dokumen, video, teks), pengumpulan tugas, kuis pilihan ganda dengan penilaian otomatis, pengelolaan nilai dan umpan balik, serta pemantauan oleh orang tua melalui akun yang terhubung dengan akun siswa. Aplikasi melayani empat role: Admin, Guru, Siswa, dan Orang Tua, dengan antarmuka dwibahasa Indonesia dan Inggris.

Tujuan produk (skripsi Bab 1.4):

1. Menyediakan media terpusat untuk distribusi materi, pengumpulan tugas, dan kuis berbasis Next.js dan PostgreSQL.
2. Menyediakan pengelolaan nilai dan penilaian otomatis (automated grading) untuk mengurangi beban guru.
3. Memberi akses pemantauan kepada orang tua melalui akun yang terhubung dengan akun siswa.

Masalah yang diselesaikan (skripsi Bab 1.1, 1.2, dan 3.2.1):

1. Guru kesulitan mengelola, mendistribusikan, dan menilai tugas dari ratusan siswa kelas VII, VIII, dan IX melalui grup pesan instan. Tugas menumpuk atau tercecer dan umpan balik terlambat.
2. Rekap nilai tugas dan kuis atau kuesioner belum terkomputerisasi secara terpusat, sehingga laporan ke sekolah dan orang tua lambat.
3. Orang tua terbatas dalam memantau perkembangan akademik, ketuntasan pengumpulan tugas, dan nilai anak.
4. Siswa membutuhkan media pembelajaran terpusat yang mudah diakses untuk memperoleh materi berupa dokumen dan video serta mengerjakan kuis atau kuesioner evaluasi (Bab 1.1).

**Di luar cakupan** (skripsi Bab 1.6):

- Administrasi keuangan, termasuk pembayaran SPP.
- Absensi harian biometrik.

Selain itu, hal berikut tidak dicakup karena tidak disebut di skripsi: komunikasi waktu nyata (chat, forum), notifikasi email/SMS, aplikasi mobile native, dan integrasi dengan sistem informasi akademik lain. [Asumsi]

### 1.3 Definisi dan Singkatan

| Istilah | Arti |
|---|---|
| SRS | Software Requirements Specification |
| PRD | Product Requirements Document |
| FR | Functional Requirement (kebutuhan fungsional) |
| NFR | Non-Functional Requirement (kebutuhan nonfungsional) |
| UJ | Uji (ID skenario pengujian Black Box) |
| KT | Keputusan Terbuka (Lampiran A) |
| MTs | Madrasah Tsanawiyah, setara SMP, tingkat kelas VII, VIII, IX |
| Role | Peran pengguna: ADMIN, TEACHER (Guru), STUDENT (Siswa), PARENT (Orang Tua) |
| Materi | Konten pembelajaran berupa dokumen, video, atau teks |
| Tugas | Pekerjaan dari guru dengan batas waktu yang dikumpulkan siswa melalui sistem |
| Kuis | Sekumpulan soal pilihan ganda yang dinilai otomatis. Skripsi menyebut fitur ini "kuis atau kuesioner" (Bab 1.1, 1.2, 1.4, 1.6, 3.2.1) dan "fitur kuesioner" (Bab 2.1.4). Di dokumen ini, "kuis" mencakup kedua istilah tersebut |
| Kunci jawaban | Satu opsi benar pada setiap soal pilihan ganda (`Answer.isCorrect = true`) |
| Automated grading | Penilaian otomatis kuis dengan rumus Bagian 4 |
| Submission | Rekaman pengumpulan tugas atau pengerjaan kuis oleh siswa |
| Akun terhubung | Relasi akun orang tua dengan akun siswa (tabel `ParentStudent`) |
| App Router | Sistem routing berbasis folder `src/app` pada Next.js |
| ORM | Object-Relational Mapping (Prisma) |
| JWT | JSON Web Token, format token sesi NextAuth |
| RBAC | Role-Based Access Control |
| CRUD | Create, Read, Update, Delete |
| ERD / LRS | Entity Relationship Diagram / Logical Record Structure |

### 1.4 Referensi

1. Naskah skripsi Science EduFun Portal, Prodi Teknologi Informasi, Universitas Bina Sarana Informatika, 2026. Bagian yang dirujuk: Bab 1.1, 1.2, 1.4, 1.6, 2.1.4, 2.1.10, 3.2.1, 3.2.2, 3.3.
2. IEEE Std 830-1998, *Recommended Practice for Software Requirements Specifications*.
3. ISO/IEC/IEEE 29148:2018, *Systems and software engineering: Life cycle processes, Requirements engineering*.
4. Dokumentasi Next.js (App Router): https://nextjs.org/docs
5. Dokumentasi Prisma ORM: https://www.prisma.io/docs
6. Dokumentasi PostgreSQL: https://www.postgresql.org/docs/
7. Dokumentasi NextAuth.js v4: https://next-auth.js.org
8. Dokumentasi Tailwind CSS: https://tailwindcss.com/docs
9. Kode sumber: `prisma/schema.prisma`, `src/lib/seed.ts`, `src/lib/auth.ts`, `src/lib/auth-utils.ts`, `src/app/**`.

### 1.5 Gambaran Isi Dokumen

- Bagian 2 menjelaskan konteks produk, pengguna, lingkungan, dan batasan.
- Bagian 3 merinci 30 kebutuhan fungsional beserta status implementasinya.
- Bagian 4 menetapkan algoritma penilaian otomatis.
- Bagian 5 memuat kamus data berdasarkan skema Prisma.
- Bagian 6 memuat antarmuka pengguna, API, dan komunikasi.
- Bagian 7 memuat kebutuhan nonfungsional.
- Bagian 8 memuat rencana pengujian Black Box.
- Bagian 9 memuat matriks keterlacakan.
- Lampiran A memuat keputusan terbuka. Lampiran B memuat daftar cacat kode yang dirujuk oleh status implementasi.

---

## 2. Deskripsi Umum

### 2.1 Perspektif Produk

EduFun Portal adalah aplikasi web mandiri. Aplikasi tidak menggantikan atau terhubung dengan sistem sekolah lain. Arsitekturnya:

```
Browser (Admin/Guru/Siswa/Orang Tua)
        |  HTTP/HTTPS
        v
Aplikasi Next.js (App Router)
  - Halaman (server component + client component)
  - Route Handler API (/api/*)
  - NextAuth (Credentials, sesi JWT)
        |  Prisma Client + @prisma/adapter-pg (pg.Pool)
        v
PostgreSQL 16
```

Pada lingkungan pengembangan, PostgreSQL dijalankan melalui `docker-compose.yml` (image `postgres:16-alpine`, port host 5433, database `elearning_portal`). Skema diterapkan dengan `npm run db:deploy` dari berkas di `prisma/migrations`, data contoh dengan `npm run db:seed`.

### 2.2 Fungsi Produk (Ringkas)

| Role | Fungsi utama |
|---|---|
| Admin | Login; kelola data guru, siswa (termasuk penempatan kelas), orang tua (termasuk penghubungan ke siswa), mata pelajaran, dan tingkat kelas VII/VIII/IX |
| Guru | Login; kelola materi; buat tugas dengan deadline; buat kuis pilihan ganda dengan kunci jawaban; lihat hasil kuis; nilai tugas dan beri umpan balik |
| Siswa | Login; akses materi; lihat dan kumpulkan tugas; kerjakan dan kirim kuis; lihat nilai kuis langsung; lihat rekap nilai |
| Orang Tua | Login; pantau perkembangan pembelajaran, ketuntasan tugas, dan nilai anak yang terhubung |
| Umum | Dwibahasa ID/EN; penilaian otomatis kuis; kontrol akses berbasis role; logout |

### 2.3 Karakteristik Pengguna

| Role | Deskripsi | Kemampuan teknis yang diasumsikan | Frekuensi pemakaian |
|---|---|---|---|
| Admin | Staf sekolah pengelola data master. Akun awal dibuat lewat seed | Terbiasa memakai aplikasi web dan formulir [Asumsi] | Awal tahun ajaran dan saat ada perubahan data [Asumsi] |
| Guru | Pengajar mata pelajaran di kelas VII, VIII, IX | Terbiasa memakai browser dan mengunggah berkas [Asumsi] | Mingguan sampai harian [Asumsi] |
| Siswa | Siswa MTs kelas VII, VIII, IX | Dapat memakai browser di komputer atau ponsel [Asumsi] | Harian [Asumsi] |
| Orang Tua | Wali siswa dengan akun yang terhubung ke akun anak | Kemampuan bervariasi; antarmuka harus sederhana [Asumsi] | Sesekali [Asumsi] |

### 2.4 Lingkungan Operasi

Sesuai skripsi Bab 3.2.2 butir 2 dan 3:

- **Perangkat keras** (butir 2.a): perangkat komputer atau laptop maupun perangkat lain yang mendukung penggunaan browser dan koneksi internet untuk mengakses sistem.
- **Perangkat lunak** (butir 2.b): 1) sistem operasi yang mendukung proses pengembangan aplikasi; 2) framework Next.js; 3) TypeScript; 4) Tailwind CSS; 5) PostgreSQL; 6) Prisma ORM; 7) browser modern untuk mengakses aplikasi.
- **Akses sistem** (butir 3): aplikasi membutuhkan koneksi internet dan browser yang mendukung agar pengguna dapat mengakses layanan sesuai hak akses masing-masing.

Di luar daftar Bab 3.2.2: aplikasi di sisi server dijalankan dengan runtime Node.js. Ini **Turunan**, karena Next.js dan Prisma ORM berjalan di atas Node.js (Bab 2.1.10 menyebut Prisma dirancang untuk aplikasi berbasis Node.js dan TypeScript).

Versi yang dipakai kode saat ini (`package.json`): Next.js 16.1.1, React 19.2.3, TypeScript 5, Tailwind CSS 4, Prisma 7.2, next-auth 4.24, bcryptjs 3, zod 4, react-hook-form 7. PostgreSQL 16 (docker-compose).

### 2.5 Batasan Desain dan Implementasi

1. Framework Next.js dengan App Router; seluruh halaman berada di `src/app`.
2. Bahasa TypeScript dengan `strict: true` (`tsconfig.json`).
3. Styling Tailwind CSS.
4. Basis data PostgreSQL, diakses hanya melalui Prisma ORM. Skema di `prisma/schema.prisma` adalah sumber kebenaran untuk ERD dan LRS.
5. Autentikasi NextAuth v4 CredentialsProvider (email, password, role) dengan sesi JWT.
6. Model pengembangan Waterfall: Analisa Kebutuhan, Desain, Code Generation, Testing, Support.
7. Metode pengujian Black Box Testing.
8. Diagram perancangan: Use Case, Activity, Sequence, Deployment, ERD, LRS. Class Diagram tidak dipakai.
9. Penilaian otomatis hanya untuk soal pilihan ganda dengan satu kunci jawaban (skripsi Bab 2.1.4).

### 2.6 Asumsi dan Ketergantungan

1. Sekolah menyediakan server atau layanan hosting yang dapat menjalankan Node.js dan PostgreSQL. [Asumsi]
2. Akun pengguna dibuat oleh Admin; tidak ada pendaftaran mandiri (KT-22 a, diputuskan 14 Des 2026).
3. Satu siswa berada di tepat satu kelas aktif per tahun ajaran, walaupun skema mengizinkan relasi banyak-ke-banyak (KT-07 a). Memindah siswa di halaman akun admin mengganti seluruh kelasnya dengan satu kelas baru (KT-28).
4. Satu orang tua dapat terhubung ke lebih dari satu anak, dan satu anak dapat memiliki lebih dari satu akun orang tua. Skema `ParentStudent` mendukung hal ini. Diputuskan 12 Des 2026 (KT-23 a). Akun orang tua boleh dibuat tanpa anak lalu dihubungkan kemudian, dan siswa nonaktif juga boleh dihubungkan (KT-29, diputuskan 14 Des 2026).
5. Materi video disediakan sebagai tautan (misalnya YouTube), bukan berkas unggahan. Dokumen dan gambar materi diunggah ke Supabase Storage (KT-09, diputuskan 11 dan 14 Des 2026).
6. Ketersediaan sistem bergantung pada koneksi internet pengguna dan server.

---

## 3. Kebutuhan Fungsional

Keterangan kolom:

- **Prioritas**: Wajib (harus ada agar tujuan skripsi tercapai), Penting (diperlukan agar sistem layak dipakai), Opsional. Padanan dengan skala MoSCoW di PRD: Wajib = M (Must), Penting = S (Should), Opsional = C (Could).
- **Sumber**: rujukan utama setiap FR adalah daftar kebutuhan fungsional skripsi Bab 3.2.2 butir 1 (a = Admin, b = Guru, c = Siswa, d = Orang Tua; angka = nomor butir). Bab lain dicantumkan sebagai rujukan pendukung.
- **Status**: Selesai, Sebagian, atau Belum, berdasarkan pemeriksaan kode sampai `feat/hapus-nama-sekolah` (17 Des 2026, setelah langkah 27). Kode cacat B1 sampai B10 dijelaskan di Lampiran B, ditambah B13, B14, dan B19 yang juga dirujuk dokumen ini. Daftar lengkap B11 ke atas ada di STATUS-FITUR.md bagian 4.2.

### 3.1 Admin

#### FR-ADM-01 Login Admin

| Atribut | Isi |
|---|---|
| Deskripsi | Admin masuk ke sistem dengan email, password, dan pilihan role Admin |
| Aktor | Admin |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.a.1; Bab 1.6 (role Admin); Bab 3.2.2 butir 3 (akses sesuai hak akses) |
| Prakondisi | Akun Admin aktif (`isActive = true`) tersedia di tabel `User` |
| Alur utama | 1) Buka `/auth/login`. 2) Pilih role Admin, isi email dan password. 3) Sistem memverifikasi email, status aktif, password (bcrypt), dan kecocokan role. 4) Sistem membuat sesi dan mengarahkan ke `/dashboard/admin` |
| Kriteria penerimaan | a) Kredensial benar mengarah ke `/dashboard/admin`. b) Password salah, email tidak terdaftar, akun nonaktif, atau role tidak cocok menampilkan pesan galat dan tetap di halaman login. c) Pesan galat tidak membedakan "email tidak ada" dan "password salah" |
| Status | **Selesai** untuk login. Bukti: `src/lib/auth.ts` (fungsi `authorize`, cek role), `src/app/auth/login/page.tsx`. Halaman tujuan sudah dijaga `requireAdmin()` (B5 diperbaiki di branch `feat/redesign-ui`) |

#### FR-ADM-02 Kelola Data Guru (CRUD)

| Atribut | Isi |
|---|---|
| Deskripsi | Admin menambah, melihat, mengubah, menonaktifkan/menghapus akun guru. Menambah guru membuat record `User` (role TEACHER) dan `TeacherProfile` |
| Aktor | Admin |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.a.2; Bab 1.6 |
| Prakondisi | Admin sudah login |
| Alur utama | 1) Buka halaman kelola pengguna, tab Guru. 2) Isi nama, email, password awal. 3) Simpan. 4) Data tampil di daftar dan dapat diubah atau dinonaktifkan |
| Kriteria penerimaan | a) Guru baru dapat login dengan kredensial yang dibuat. b) Email duplikat ditolak dengan pesan jelas. c) Field wajib kosong ditolak. d) Guru yang dinonaktifkan tidak dapat login. e) Password disimpan dalam bentuk hash bcrypt. f) Daftar guru dapat dicari berdasarkan nama atau email |
| Status | **Selesai** (`feat/admin-akun`). Halaman `/admin/users` (menu Akun pengguna, tab Guru `?peran=guru`) menampilkan akun guru aktif dan nonaktif dengan jumlah mapel yang diampu; admin menambah, mengubah nama dan email, mereset kata sandi, menonaktifkan, dan menghapus akun lewat dialog. API `/api/admin/users` dan `/api/admin/users/[id]` (ADMIN saja). Kriteria a) guru baru langsung bisa login, juga bila email diketik dengan huruf besar (UJ-05); b) email yang sudah dipakai akun mana pun, tanpa membedakan huruf besar dan kecil, ditolak 409 dan form menampilkan "Email ... sudah terdaftar" (UJ-06); c) nama, email, atau kata sandi kosong ditolak 400 per field; d) akun nonaktif ditolak saat login dan sesinya langsung berakhir (UJ-07, B8); e) kata sandi disimpan sebagai hash bcrypt cost 12 (NFR-01); f) pencarian nama atau email di halaman. Guru yang masih mengampu mapel, punya materi, tugas, atau kuis, atau sudah menilai tidak bisa dihapus (409, KT-26 dan KT-28), hanya dinonaktifkan |

#### FR-ADM-03 Kelola Data Siswa (CRUD dan Penempatan Kelas)

| Atribut | Isi |
|---|---|
| Deskripsi | Admin mengelola akun siswa (`User` role STUDENT + `StudentProfile`) dan menempatkan siswa ke kelas |
| Aktor | Admin |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.a.3; Bab 1.6. Penempatan kelas: **Turunan** (siswa hanya melihat konten kelasnya) |
| Prakondisi | Admin login; minimal satu kelas tersedia (FR-ADM-06) |
| Alur utama | 1) Buka tab Siswa. 2) Isi nama, email, password awal, pilih kelas. 3) Simpan. 4) Siswa muncul di daftar dan di kelas yang dipilih |
| Kriteria penerimaan | a) Siswa baru dapat login dan hanya melihat materi, tugas, kuis kelasnya. b) Email duplikat ditolak. c) Siswa tanpa kelas ditolak (KT-18 a, diputuskan 14 Des 2026). d) Pemindahan kelas langsung mengubah materi/tugas/kuis yang terlihat siswa. e) Daftar siswa dapat difilter per kelas |
| Status | **Selesai** (`feat/admin-akun`). Tab Siswa (`/admin/users?peran=siswa`): siswa wajib langsung ditempatkan di satu kelas aktif saat dibuat; tanpa kelas ditolak dengan pesan "Kelas wajib dipilih" (UJ-09). Memindah kelas lewat form ubah (PATCH `classId`) mengganti kelas siswa (`StudentProfile.classes`, M:N) dan langsung mengubah materi, tugas, dan kuis yang ia lihat tanpa login ulang, karena semua halaman siswa membaca kelas dari basis data (UJ-08, UJ-10). Daftar siswa bisa disaring per kelas dan dicari. Pengumpulan dan nilai lama tetap tersimpan, dan rekap nilai guru menampilkan kelas mapel tempat nilai diperoleh, bukan kelas siswa sekarang. Siswa yang sudah mengumpulkan atau punya nilai tidak bisa dihapus (409, KT-26) |

#### FR-ADM-04 Kelola Data Orang Tua dan Penghubungan ke Siswa

| Atribut | Isi |
|---|---|
| Deskripsi | Admin mengelola akun orang tua (`User` role PARENT + `ParentProfile`) dan menghubungkannya dengan satu atau lebih akun siswa melalui `ParentStudent` |
| Aktor | Admin |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.a.4; Bab 1.6 (kelola data orang tua). Penghubungan akun: **Turunan** dari Bab 3.2.2 butir 1.d.4, Bab 1.4 butir c, dan Bab 1.6 ("akun yang terhubung dengan akun siswa") |
| Prakondisi | Admin login; akun siswa sudah ada |
| Alur utama | 1) Buka tab Orang Tua. 2) Isi nama, email, password awal. 3) Pilih satu atau lebih siswa yang dihubungkan. 4) Simpan |
| Kriteria penerimaan | a) Orang tua baru dapat login. b) Setelah dihubungkan, orang tua melihat data anak tersebut dan tidak melihat siswa lain. c) Menghubungkan pasangan orang tua-siswa yang sama dua kali ditolak (unik `parentId, studentId`). d) Memutus hubungan langsung menghilangkan akses ke data anak itu |
| Status | **Selesai** (`feat/admin-akun`, `feat/admin-tautan-orang-tua`). Kriteria a: akun orang tua ditambah, diubah, dinonaktifkan, dan dihapus di tab Orang tua (`/admin/users?peran=orangtua`) dan langsung bisa login. Kriteria b sampai d: form akun orang tua punya bagian Anak yang terhubung. Admin memilih satu atau lebih siswa (dikelompokkan per kelas) saat menambah atau mengubah akun, lalu menyimpan (`POST /api/admin/users` dengan `studentIds`; `PATCH /api/admin/users/[id]` dengan `linkStudentIds` dan `unlinkStudentIds`). Orang tua langsung melihat anak yang terhubung dan tetap ditolak 403 untuk siswa lain. Siswa yang sudah terhubung tampil "sudah terhubung" di pilihan dan tidak bisa dipilih lagi; bila tetap dikirim (mis. admin lain menghubungkannya lebih dulu) API menjawab 409 dengan kode `already_linked` beserta id siswanya, form menampilkan "Sudah terhubung: nama", dan perubahan lain di permintaan itu tidak tersimpan. Unik (`parentId`, `studentId`) tetap dijaga basis data. Melepas anak langsung menutup akses orang tua ke data anak itu, juga pada sesi yang sedang terbuka. Akun orang tua boleh dibuat tanpa anak (KT-29 a) dan siswa nonaktif boleh dihubungkan (KT-29 b). Baris orang tua di daftar menampilkan nama anaknya, dan pencarian di tab Orang tua juga mencocokkan nama anak |

#### FR-ADM-05 Kelola Data Mata Pelajaran

| Atribut | Isi |
|---|---|
| Deskripsi | Admin menambah, mengubah, menonaktifkan mata pelajaran dan menetapkan guru pengampu per kelas |
| Aktor | Admin |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.a.5; Bab 1.6 (mengelola data mata pelajaran). Penetapan guru pengampu: **Turunan**, diperlukan agar guru hanya dapat membuat materi, tugas, dan kuis untuk mapel yang diampunya (FR-GRU-02, FR-GRU-03, FR-GRU-05) |
| Prakondisi | Admin login; kelas dan guru tersedia |
| Alur utama | 1) Buka halaman mata pelajaran. 2) Isi nama, deskripsi, kelas, guru pengampu. 3) Simpan |
| Kriteria penerimaan | a) Mapel baru muncul di pilihan mapel guru pengampu saat membuat materi, tugas, kuis. b) Nama kosong ditolak. c) Mapel yang dinonaktifkan tidak muncul di pilihan guru |
| Status | **Selesai** (`feat/admin-mapel`). Halaman `/admin/subjects` (menu Mata pelajaran admin) memilih kelas lewat `?kelas=<id>` dan menampilkan mapel kelas itu, aktif lalu nonaktif, dengan KKM, guru pengampu, dan jumlah materi, tugas, dan kuis. Admin menambah, mengubah, menonaktifkan, dan menghapus mapel lewat dialog: nama, deskripsi, kelas, guru pengampu (boleh kosong), dan KKM 0-100 (KT-27, KT-13). API `/api/admin/subjects` dan `/api/admin/subjects/[id]` (ADMIN saja): nama kosong ditolak 400 (kriteria b, UJ-15); mapel baru langsung muncul di pilihan mapel guru pengampu (kriteria a, UJ-14); mapel nonaktif, atau mapel di kelas nonaktif, tidak muncul di pilihan guru, dan guru tidak bisa membuat materi, tugas, atau kuis baru untuknya (POST 403); yang sudah ada tetap tersimpan, dan tugas serta kuis tetap bisa diubah pembuatnya (kriteria c, B19). Hanya kelas aktif dan akun guru aktif yang bisa dipilih. Nama yang sama di kelas yang sama ditolak 409; nama dirapikan dulu (spasi ganda, NBSP, dan karakter tak terlihat), jadi variasi seperti itu juga dianggap kembar. Kelas hanya bisa diganti selama mapel belum punya materi, tugas, kuis, atau nilai (409 `class_locked`), karena data itu menyimpan kelasnya sendiri. Guru yang menyimpan materi, tugas, atau kuis mengunci baris mapel yang sama, jadi kelas yang tersimpan selalu sama dengan kelas mapelnya walau admin memindah atau menghapus mapel pada saat yang sama. Mengganti guru tidak memindah data lama: materi, tugas, dan kuis tetap milik guru pembuatnya. Hapus hanya untuk mapel tanpa materi, tugas, kuis, dan nilai (KT-26); mapel lain dibalas 409 dan hanya bisa dinonaktifkan. Catatan skema: `Subject` terikat ke satu `classId` (KT-08 a) |

#### FR-ADM-06 Kelola Data Tingkat Kelas VII, VIII, IX

| Atribut | Isi |
|---|---|
| Deskripsi | Admin mengelola kelas (nama rombel, tingkat, tahun ajaran, status aktif). Tingkat yang diizinkan hanya VII, VIII, IX |
| Aktor | Admin |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.a.6; Bab 1.6 |
| Prakondisi | Admin login |
| Alur utama | 1) Buka halaman kelas. 2) Isi nama kelas (misal "VII-A"), pilih tingkat, isi tahun ajaran. 3) Simpan |
| Kriteria penerimaan | a) Pilihan tingkat hanya VII, VIII, IX (disimpan sebagai 7, 8, 9). b) Nilai tingkat di luar itu ditolak oleh server. c) Kelas tampil di pilihan penempatan siswa dan penetapan mapel |
| Status | **Selesai** (`feat/admin-kelas`, kriteria c lengkap di `feat/admin-akun`). Halaman `/admin/classes` (menu Kelas admin) menampilkan kelas aktif dan nonaktif dengan tingkat VII, VIII, IX, tahun ajaran, jumlah siswa, dan jumlah mapel; admin menambah, mengubah, menonaktifkan, dan menghapus kelas lewat dialog. API `/api/admin/classes` dan `/api/admin/classes/[id]` (ADMIN saja): tingkat selain 7, 8, 9 ditolak 400 (kriteria a dan b, UJ-16, UJ-17), tahun ajaran harus dua tahun berurutan (mis. 2026/2027), dan nama kelas yang sama di tahun ajaran yang sama ditolak 409 (sejalan dengan email duplikat di FR-ADM-02). Hapus hanya untuk kelas tanpa siswa, mapel, materi, tugas, dan kuis (KT-26); kelas lain dibalas 409 dan hanya bisa dinonaktifkan. Kelas nonaktif tidak muncul di pilihan kelas guru. Kriteria c): penetapan mapel per kelas ada di halaman mapel (FR-ADM-05, `feat/admin-mapel`), dan penempatan siswa ada di halaman akun (FR-ADM-03, `feat/admin-akun`): hanya kelas aktif yang bisa dipilih |

### 3.2 Guru

#### FR-GRU-01 Login Guru

| Atribut | Isi |
|---|---|
| Deskripsi | Guru masuk dengan email, password, dan role Guru |
| Aktor | Guru |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.b.1; Bab 1.6 |
| Prakondisi | Akun guru aktif |
| Alur utama | Sama dengan FR-ADM-01; tujuan `/dashboard/teacher` |
| Kriteria penerimaan | Sama dengan FR-ADM-01 butir a-c untuk role Guru |
| Status | **Selesai**. Bukti: `src/lib/auth.ts`, `src/app/auth/login/page.tsx`, `src/app/dashboard/teacher/page.tsx` (`requireTeacher`) |

#### FR-GRU-02 Kelola Materi Pembelajaran

| Atribut | Isi |
|---|---|
| Deskripsi | Guru membuat, melihat, mengubah, dan menghapus materi berupa dokumen (PDF), video, atau teks untuk mapel dan kelas yang diampunya, dengan status Draf atau Terbit |
| Aktor | Guru |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.b.2; Bab 1.6; Bab 1.1 (materi berupa dokumen dan video) |
| Prakondisi | Guru login; guru menjadi pengampu minimal satu mapel |
| Alur utama | 1) Buka `/teacher/materials`. 2) Klik tambah materi. 3) Pilih mapel dan kelas (hanya yang diampu), isi judul, deskripsi, jenis materi; unggah berkas, isi URL video, atau tulis teks. 4) Pilih status. 5) Simpan |
| Kriteria penerimaan | a) Materi Terbit tampil di halaman siswa kelas tujuan; materi Draf tidak tampil. b) Judul, mapel, kelas wajib. c) Guru tidak dapat membuat materi untuk mapel yang tidak diampunya (403). d) Materi dapat diubah dan dihapus oleh pembuatnya. e) Berkas dokumen dan video dapat dibuka siswa |
| Status | **Selesai** (`fix/api-foundation`, `feat/materi-edit-hapus`, `feat/materi-video-dokumen`, `feat/batasi-jenis-berkas`). Daftar, dialog lihat, buat, ubah, dan hapus materi berfungsi (`src/app/teacher/materials/client-page.tsx`, `/api/materials`, `/api/materials/[id]`); kepemilikan mapel dicek di server (`src/lib/ownership.ts`) dan masukan divalidasi zod (`src/lib/schemas/material.ts`). Sejak `feat/materi-video-dokumen` (KT-09, 14 Des 2026) jenis materi menentukan isiannya: Teks tanpa berkas, Video berupa tautan http/https, Dokumen (PDF, DOC/DOCX, PPT/PPTX) dan Gambar (JPG/PNG) berupa berkas yang diunggah langsung ke Supabase Storage lewat `/api/materials/upload`, paling besar 50 MB. Aturan itu diperiksa di server (`planMaterialFile`, `src/lib/materials.ts`), dan berkas hanya diterima dari folder `materi/<id guru>/` milik pengirim. Berkas lama yang diganti, dilepas, atau materinya dihapus ikut dihapus dari penyimpanan, hanya bila berada di folder materi guru itu dan tidak dipakai materi lain. Halaman dijaga `requireTeacher()` di server (B6 diperbaiki) |

#### FR-GRU-03 Buat dan Kelola Tugas

| Atribut | Isi |
|---|---|
| Deskripsi | Guru membuat, melihat, mengubah, dan menghapus tugas untuk kelas yang diampunya, termasuk judul, deskripsi/instruksi, nilai maksimum, dan jenis pengumpulan (berkas, teks, atau keduanya) |
| Aktor | Guru |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.b.3; Bab 1.6; Bab 1.2 butir 1 |
| Prakondisi | Guru login dan mengampu mapel |
| Alur utama | 1) Buka `/teacher/assignments`. 2) Klik buat tugas. 3) Isi judul, deskripsi, mapel, kelas, deadline (FR-GRU-04), jenis pengumpulan. 4) Simpan |
| Kriteria penerimaan | a) Tugas tampil di daftar guru dan di halaman tugas siswa kelas tujuan. b) Field wajib kosong ditolak (400). c) Guru tidak dapat membuat tugas untuk kelas/mapel yang tidak diampu (403). d) Tugas dapat diubah dan dihapus. e) Daftar guru menampilkan jumlah pengumpulan per tugas |
| Status | **Selesai** (`fix/validasi-tugas`, `feat/unggah-berkas`, `feat/kelola-tugas`). Buat dan daftar berfungsi (`src/app/teacher/assignments/client-page.tsx`, POST/GET `/api/assignments`) dengan input nilai maksimal dan instruksi. Sejak `fix/validasi-tugas` POST divalidasi zod (`src/lib/schemas/assignment.ts`): judul wajib, tenggat di masa depan, nilai maksimal bilangan bulat 1-1000 (default 100), jenis pengumpulan FILE/TEXT/BOTH, teks tanpa karakter NUL; ditolak 400 dengan nama field (kriteria b). Hanya mapel yang diampu (403), kelas diambil dari mapel (kriteria c). Form menampilkan penyebab penolakan di kolom terkait. Guru bisa melampirkan satu berkas saat membuat tugas (KT-24, `feat/unggah-berkas`): diunggah lewat POST `/api/assignments/upload`, disimpan di `Assignment.attachmentUrl`, dan dibuka siswa dari dialog tugas. Ubah, nonaktifkan, dan hapus dari `/teacher/assignments/[id]` lewat PATCH/DELETE `/api/assignments/[id]`, hanya oleh guru pemilik (kriteria d). Tugas yang sudah dikumpulkan siswa tidak bisa dihapus, hanya dinonaktifkan. Nilai maksimal dan jenis pengumpulan tetap bisa diubah: nilai maksimal tidak boleh di bawah nilai tertinggi yang sudah diberikan, angka nilai tetap dan `Grade.percentage` dihitung ulang, sedangkan jawaban yang sudah masuk tetap sah (KT-25). Kelas dan mapel tidak bisa dipindah. Lampiran bisa diganti atau dihapus; berkas lama dihapus dari penyimpanan bila tidak dipakai tugas lain |

#### FR-GRU-04 Tentukan Batas Waktu (Deadline) Tugas

| Atribut | Isi |
|---|---|
| Deskripsi | Guru menetapkan dan mengubah tanggal-jam batas pengumpulan tugas |
| Aktor | Guru |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.b.4; Bab 1.6 ("membuat/mengatur tugas beserta deadline") |
| Prakondisi | Guru membuat atau mengubah tugas |
| Alur utama | Guru mengisi field deadline (tanggal dan jam) saat membuat atau mengubah tugas |
| Kriteria penerimaan | a) Deadline wajib diisi. b) Deadline pada waktu yang sudah lewat ditolak saat pembuatan. c) Siswa melihat deadline dan sisa waktu. d) Pengumpulan setelah deadline diperlakukan sesuai KT-05 (default [Asumsi]: diterima dan ditandai Terlambat, `isLate = true`). e) Perubahan deadline langsung terlihat oleh siswa |
| Status | **Selesai** (`fix/validasi-tugas`, `feat/kelola-tugas`). Input `datetime-local` wajib dan siswa melihat sisa waktu. Sejak `fix/validasi-tugas` server menolak deadline kosong, bukan tanggal ISO 8601 dengan zona waktu, atau yang tidak setelah waktu server (400, kriteria a dan b); form menampilkan "Tenggat harus setelah waktu sekarang" di bawah kolom Tenggat, juga bila jam perangkat meleset. Guru mengubah deadline lewat Ubah tugas dan siswa langsung melihat deadline baru (kriteria e). Deadline baru harus setelah waktu server; deadline lama yang tidak diubah tetap diterima, supaya tugas yang sudah lewat masih bisa dikoreksi. Pengaruhnya ke tanda Terlambat ada di KT-25 |

#### FR-GRU-05 Buat dan Kelola Kuis Pilihan Ganda

| Atribut | Isi |
|---|---|
| Deskripsi | Guru membuat, melihat, mengubah, dan menghapus kuis berisi soal pilihan ganda untuk kelas yang diampunya, dengan judul, deskripsi, batas waktu pengerjaan (opsional), dan daftar soal beserta opsi jawaban |
| Aktor | Guru |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.b.5; Bab 1.6; Bab 2.1.4 |
| Prakondisi | Guru login dan mengampu mapel |
| Alur utama | 1) Buka `/teacher/quizzes`. 2) Klik buat kuis. 3) Isi data kuis, pilih mapel dan kelas. 4) Tambah soal: teks soal dan opsi jawaban (minimal 2, default 4). 5) Tandai kunci (FR-GRU-06). 6) Simpan |
| Kriteria penerimaan | a) Kuis tanpa soal ditolak. b) Soal tanpa teks atau dengan kurang dari 2 opsi ditolak. c) Tipe soal yang diterima hanya pilihan ganda (KT-01). d) Kuis tampil di halaman siswa kelas tujuan. e) Kuis dapat diubah selama belum ada siswa yang mengerjakan [Asumsi] (KT-21) dan dapat dihapus |
| Status | **Selesai**. Buat dan daftar berfungsi (`src/app/teacher/quizzes/client-page.tsx`, POST/GET `/api/quizzes`). Validasi server lengkap (`feat/validasi-kuis-server`, `src/lib/schemas/quiz.ts`): kuis tanpa soal, soal tanpa teks, kurang dari 2 atau lebih dari 6 opsi, opsi kembar, dan tipe selain pilihan ganda ditolak 400 (kriteria a, b, c). Kelas diambil dari mapel yang diampu. Form guru mendukung 2-6 opsi. Soal nonaktif tidak dikirim ke siswa. Ubah, nonaktifkan, dan hapus (kriteria e, `feat/kelola-kuis`): di halaman `/teacher/quizzes/[id]` guru pemilik membuka form ubah (judul, deskripsi, batas waktu, soal, kunci; satu soal bisa diubah tanpa menulis ulang), menonaktifkan atau mengaktifkan kuis dengan konfirmasi, dan menghapus kuis dengan konfirmasi. GET/PATCH/DELETE `/api/quizzes/[id]` hanya untuk pemilik (guru lain 403). Sesuai KT-21 a, begitu ada siswa yang mulai mengerjakan, soal, kunci, dan batas waktu terkunci (409 `locked`), judul dan deskripsi tetap bisa diubah, dan kuis tidak bisa dihapus (409 `has_attempts`), hanya dinonaktifkan. Baris kuis dikunci saat diubah atau dihapus, jadi siswa yang mulai pada saat yang sama selalu menerima soal versi lama atau baru secara utuh, atau 404 bila kuis terhapus |

#### FR-GRU-06 Tentukan Kunci Jawaban Tiap Soal

| Atribut | Isi |
|---|---|
| Deskripsi | Guru menandai tepat satu opsi sebagai kunci jawaban pada setiap soal pilihan ganda |
| Aktor | Guru |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.b.6; Bab 2.1.4; Bab 3.3 (kunci_jawaban diambil dari basis data) |
| Prakondisi | Guru sedang membuat atau mengubah soal |
| Alur utama | Guru memilih satu opsi melalui radio button "jawaban benar" |
| Kriteria penerimaan | a) Setiap soal wajib memiliki tepat satu opsi `isCorrect = true`; server menolak soal dengan 0 atau lebih dari 1 kunci. b) Kunci jawaban tidak pernah dikirim ke browser siswa |
| Status | **Selesai** (`feat/validasi-kuis-server`). Server menolak soal dengan 0 atau lebih dari 1 kunci dengan 400 (`src/lib/schemas/quiz.ts`, B10 diperbaiki). Form memakai radio sehingga hanya satu kunci terpilih. Kunci tidak dikirim ke siswa (GET `/api/quizzes` tidak memilih `isCorrect`) |

#### FR-GRU-07 Lihat Hasil Pengerjaan dan Nilai Kuis Siswa

| Atribut | Isi |
|---|---|
| Deskripsi | Guru melihat daftar siswa yang mengerjakan kuis beserta waktu kirim, jumlah benar, jumlah soal, dan nilai, serta daftar siswa yang belum mengerjakan |
| Aktor | Guru |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.b.7; Bab 1.6 ("mengelola penilaian"); Bab 1.2 butir 2 (rekap nilai terpusat) |
| Prakondisi | Kuis milik guru sudah dikerjakan minimal satu siswa |
| Alur utama | 1) Buka daftar kuis. 2) Klik lihat hasil pada satu kuis. 3) Sistem menampilkan tabel hasil per siswa |
| Kriteria penerimaan | a) Nilai yang tampil sama dengan nilai yang dilihat siswa. b) Guru hanya dapat melihat hasil kuis miliknya. c) Siswa kelas tujuan yang belum mengerjakan ditandai "Belum mengerjakan" |
| Status | **Selesai** (`feat/hasil-kuis-guru`). Baris kuis di `/teacher/quizzes` membuka `/teacher/quizzes/[id]` ("Lihat hasil"). GET `/api/quizzes/[id]/results` hanya untuk guru pemilik (guru lain 403, halaman 404), menilai dulu pengerjaan yang waktunya habis tanpa dikirim, lalu mengirim per siswa: status, waktu kirim, jumlah benar, jumlah soal, nilai dari `Grade.percentage` (sama dengan yang dilihat siswa), dan ketuntasan KKM. Halaman mengelompokkan Sudah mengerjakan (tabel; baris bertumpuk di ponsel), Sedang mengerjakan, dan Belum mengerjakan, dengan rata-rata dan jumlah tuntas di kepala halaman. Teks dwibahasa |

#### FR-GRU-08 Kelola Penilaian Tugas dan Umpan Balik

| Atribut | Isi |
|---|---|
| Deskripsi | Guru melihat pengumpulan tugas per tugas, membuka jawaban/berkas siswa, memberi nilai dan umpan balik tertulis |
| Aktor | Guru |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.b.8; Bab 1.6; Bab 1.2 butir 1 (umpan balik terlambat); Bab 2.1.4 dan 3.3 (jawaban uraian dinilai manual oleh guru) |
| Prakondisi | Ada pengumpulan untuk tugas milik guru |
| Alur utama | 1) Buka detail tugas. 2) Pilih satu pengumpulan. 3) Isi nilai (0 sampai `maxScore`) dan umpan balik. 4) Simpan. 5) Sistem mengisi `Submission.score`, `feedback`, `gradedBy`, `gradedAt` dan membuat/memperbarui `Grade` |
| Kriteria penerimaan | a) Nilai di luar 0..`maxScore` ditolak. b) Siswa melihat nilai dan umpan balik di halaman tugasnya. c) Nilai muncul di rekap nilai siswa dan orang tua. d) Guru hanya dapat menilai tugas miliknya. e) Pengumpulan terlambat ditandai |
| Status | **Selesai** (`feat/penilaian-tugas`, `feat/orang-tua-tugas-nilai`). Halaman `/teacher/assignments/[id]` (hanya guru pemilik) mengelompokkan Perlu dinilai, Sudah dinilai, dan Belum mengumpulkan. PATCH `/api/submissions/[id]/grade` mengisi `score`, `feedback`, `gradedBy`, `gradedAt` dan membuat/memperbarui `Grade` dalam satu transaksi. Terpenuhi: a) nilai bilangan bulat 0..`maxScore`, di luar itu 400; b) siswa melihat nilai dan umpan balik; c) nilai masuk rekap siswa (`/student/grades`) dan rekap orang tua (`/parent/grades`, GET `/api/parent/children/[studentId]/grades`, lengkap dengan umpan balik guru; UJ-40, UJ-66); d) guru lain 403; e) tanda Terlambat di daftar dan dialog. Nilai boleh diubah dan umpan balik opsional (keputusan pemilik repo, 10 Des 2026) |

### 3.3 Siswa

#### FR-SIS-01 Login Siswa

| Atribut | Isi |
|---|---|
| Deskripsi | Siswa masuk dengan email, password, dan role Siswa |
| Aktor | Siswa |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.c.1; Bab 1.6 |
| Prakondisi | Akun siswa aktif |
| Alur utama | Sama dengan FR-ADM-01; tujuan `/dashboard/student` |
| Kriteria penerimaan | Sama dengan FR-ADM-01 butir a-c untuk role Siswa |
| Status | **Selesai**. Bukti: `src/lib/auth.ts`, `src/app/auth/login/page.tsx`, `src/app/dashboard/student/page.tsx` (`requireStudent`) |

#### FR-SIS-02 Lihat dan Akses Materi

| Atribut | Isi |
|---|---|
| Deskripsi | Siswa melihat daftar materi berstatus Terbit untuk kelasnya, membaca teks, membuka/mengunduh dokumen, dan memutar video |
| Aktor | Siswa |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.c.2; Bab 1.6; Bab 1.1 (materi berupa dokumen dan video) |
| Prakondisi | Siswa login dan terdaftar di kelas |
| Alur utama | 1) Buka `/student/materials`. 2) Pilih materi. 3) Sistem menampilkan isi teks, tautan dokumen, atau pemutar video |
| Kriteria penerimaan | a) Hanya materi Terbit dan aktif dari kelas siswa yang tampil. b) Materi Draf dan materi kelas lain tidak tampil. c) Dokumen dapat dibuka/diunduh. d) Video dapat diputar di halaman atau dibuka di tautannya |
| Status | **Selesai** (`feat/materi-video-dokumen`). Daftar per mapel dan dialog isi materi berfungsi (`src/app/student/materials/client-page.tsx`, GET `/api/student/materials`, hanya materi Terbit dan aktif dari kelas siswa). Isi dialog mengikuti jenis materi (`src/components/material-detail.tsx`): video YouTube diputar di dialog (youtube-nocookie.com) dengan link Buka di YouTube, tautan video lain dibuka lewat tombol Buka video, dokumen dibuka lewat tombol Buka dokumen (PDF tampil di browser), dan gambar tampil langsung dengan link Buka gambar ukuran penuh. Halaman dijaga `requireStudent()` di server (B6 diperbaiki). Teks halaman dwibahasa |

#### FR-SIS-03 Lihat Tugas dari Guru

| Atribut | Isi |
|---|---|
| Deskripsi | Siswa melihat daftar tugas aktif untuk kelasnya beserta deskripsi, deadline, sisa waktu, status pengumpulan, nilai, dan umpan balik |
| Aktor | Siswa |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.c.3; Bab 1.6 |
| Prakondisi | Siswa login |
| Alur utama | Buka `/student/assignments`; sistem menampilkan tugas urut deadline |
| Kriteria penerimaan | a) Hanya tugas kelas siswa yang tampil. b) Status menunjukkan Belum dikumpulkan / Sudah dikumpulkan / Terlambat / Sudah dinilai. c) Nilai dan umpan balik tampil bila sudah dinilai |
| Status | **Selesai** (`feat/pengumpulan-tugas-teks`). Daftar tugas kelas siswa dengan deadline, sisa waktu, dan status Belum dikumpulkan / Sudah dikumpulkan / Terlambat / Belum dinilai / nilai (`src/app/student/assignments/client-page.tsx`, GET `/api/assignments`). Dialog tugas menampilkan jawaban yang dikirim, nilai, dan umpan balik guru bila sudah dinilai. Semua label dwibahasa |

#### FR-SIS-04 Kumpulkan Tugas Melalui Sistem

| Atribut | Isi |
|---|---|
| Deskripsi | Siswa mengirim jawaban tugas berupa teks, berkas, atau keduanya sesuai `submissionType` |
| Aktor | Siswa |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.c.4; Bab 1.6; Bab 1.4 butir a |
| Prakondisi | Siswa login; tugas aktif untuk kelasnya |
| Alur utama | 1) Buka tugas. 2) Tulis jawaban dan/atau pilih berkas. 3) Klik kirim. 4) Sistem menyimpan `Submission` dengan `submittedAt` dan `isLate`. 5) Status tugas berubah menjadi Sudah dikumpulkan |
| Kriteria penerimaan | a) Pengumpulan kosong ditolak. b) Jenis isian mengikuti `submissionType` (FILE wajib berkas, TEXT wajib teks, BOTH minimal salah satu [Asumsi] (KT-19)). c) Berkas di luar batas NFR-16 (jenis atau ukuran) ditolak. d) Pengumpulan setelah deadline mengikuti KT-05. e) Satu siswa satu pengumpulan per tugas; pengiriman ulang sebelum dinilai menimpa pengumpulan lama [Asumsi] (KT-06). f) Siswa tidak dapat mengumpulkan untuk tugas kelas lain |
| Status | **Selesai** (`feat/pengumpulan-tugas-teks`, `feat/unggah-berkas`, `feat/batasi-jenis-berkas`). POST `/api/assignments/[id]/submit` dan form di dialog tugas. a) jawaban kosong 400; b) TEXT wajib teks, FILE wajib berkas, BOTH minimal salah satu (KT-19 a); c) ukuran paling besar 50 MB (batas penyimpanan), jenis hanya PDF, DOC/DOCX, PPT/PPTX, JPG/PNG, diperiksa di form dan di server dari akhiran nama berkas (NFR-16, KT-09); d) KT-05 a: kiriman setelah deadline diterima, `isLate = true`, label Terlambat di siswa dan guru; e) KT-06 a: unik (`studentId`, `assignmentId`), kirim ulang menimpa selama `score` masih kosong, 409 `graded` bila sudah dinilai, berkas lama dihapus dari penyimpanan; f) tugas kelas lain atau nonaktif 404. Berkas diunggah browser langsung ke Supabase Storage lewat alamat sekali pakai dari POST `/api/assignments/[id]/upload`, lalu server memeriksa berkas itu ada, tidak kosong, dan milik siswa tersebut |

#### FR-SIS-05 Kerjakan Kuis Pilihan Ganda

| Atribut | Isi |
|---|---|
| Deskripsi | Siswa membuka kuis, membaca soal satu per satu, memilih satu opsi per soal, dan berpindah antarsoal |
| Aktor | Siswa |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.c.5; Bab 1.6; Bab 1.1 |
| Prakondisi | Siswa login; kuis aktif untuk kelasnya; siswa belum mengerjakan (KT-04) |
| Alur utama | 1) Buka `/student/quizzes`. 2) Klik mulai. 3) Pilih jawaban, navigasi Sebelumnya/Berikutnya. 4) Lanjut ke FR-SIS-06 |
| Kriteria penerimaan | a) Kunci jawaban tidak terkirim ke browser. b) Satu soal hanya dapat memiliki satu pilihan. c) Bila kuis memiliki `timeLimit`, hitung mundur berjalan dan kuis terkirim otomatis saat waktu habis [Asumsi] (KT-20). d) Indikator menunjukkan soal yang belum dijawab |
| Status | **Selesai** (`feat/penilaian-otomatis-kuis`). Kuis dimulai di server (POST `/api/quizzes/[id]/start`) yang mencatat `Submission.startedAt` dan mengirim soal tanpa kunci. Dialog `src/app/student/quizzes/quiz-runner.tsx`: navigasi soal, satu pilihan per soal, setiap pilihan langsung tersimpan di server (`PUT /api/quizzes/[id]/answers`, kolom `Submission.draftAnswers`) dengan cadangan di perangkat bila koneksi putus, penghitung soal terjawab, hitung mundur dari jam server dan kirim otomatis saat waktu habis (KT-20 a), layar konfirmasi yang menyebut nomor soal yang belum dijawab. Teks dwibahasa |

#### FR-SIS-06 Kirim Jawaban Kuis

| Atribut | Isi |
|---|---|
| Deskripsi | Siswa mengirim seluruh jawaban kuis ke server untuk dinilai otomatis (FR-UMM-02) |
| Aktor | Siswa |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.c.6; Bab 2.1.4; Bab 3.3 ("Terima jawaban_siswa") |
| Prakondisi | Siswa sedang mengerjakan kuis (FR-SIS-05) |
| Alur utama | 1) Klik kirim. 2) Bila ada soal kosong, sistem meminta konfirmasi. 3) Browser mengirim pasangan (id soal, id opsi) ke server. 4) Server menilai, menyimpan jawaban per soal, `Submission`, dan `Grade` dalam satu transaksi |
| Kriteria penerimaan | a) Jawaban tersimpan per soal. b) Soal tidak dijawab dihitung salah. c) Nilai dihitung di server; nilai yang dikirim klien diabaikan. d) Pengiriman ganda (misal klik dua kali) tidak membuat dua `Submission` |
| Status | **Selesai** (`feat/penilaian-otomatis-kuis`). POST `/api/quizzes/[id]/submit` hanya untuk siswa kelas itu; field selain `answers` (mis. `score`) diabaikan. `Submission`, `QuizAnswer` per soal, dan `Grade` ditulis dalam satu transaksi; kiriman kedua dan kiriman lewat batas waktu + 60 detik ditolak 409. Lima kiriman bersamaan menghasilkan satu 201 dan empat 409, satu `Grade` |

#### FR-SIS-07 Lihat Nilai Kuis Langsung Setelah Mengirim

| Atribut | Isi |
|---|---|
| Deskripsi | Setelah mengirim, siswa langsung melihat jumlah benar, jumlah soal, dan nilai akhir |
| Aktor | Siswa |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.c.7; Bab 2.1.4; Bab 3.3 ("Tampilkan nilai_akhir kepada siswa") |
| Prakondisi | FR-SIS-06 berhasil |
| Alur utama | Server mengembalikan hasil; sistem menampilkan halaman/ringkasan hasil |
| Kriteria penerimaan | a) Nilai tampil tanpa menunggu tindakan guru. b) Contoh: 8 benar dari 10 soal menampilkan nilai 80. c) Nilai yang tampil sama dengan yang tersimpan di basis data dan yang dilihat guru. d) Nilai tetap dapat dilihat kembali di daftar kuis |
| Status | **Selesai** (`feat/penilaian-otomatis-kuis`). Setelah kirim, dialog langsung menampilkan nilai, "8 dari 10 soal benar", Tuntas/Belum tuntas, dan KKM mapel. Nilai yang tampil adalah `Grade.percentage`, sama di daftar kuis, rekap siswa, dan rekap guru. Daftar kuis menyimpan nilai untuk dilihat kembali |

#### FR-SIS-08 Lihat Hasil dan Rekapitulasi Nilai

| Atribut | Isi |
|---|---|
| Deskripsi | Siswa melihat seluruh nilai tugas dan kuisnya per mapel beserta rata-rata |
| Aktor | Siswa |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.c.8; Bab 1.6; Bab 1.2 butir 2 |
| Prakondisi | Siswa login |
| Alur utama | Buka `/student/grades`; sistem menampilkan daftar nilai dan rata-rata |
| Kriteria penerimaan | a) Nilai tugas (dari FR-GRU-08) dan kuis (dari FR-UMM-02) keduanya muncul. b) Rata-rata dihitung dari nilai yang tampil. c) Siswa hanya melihat nilainya sendiri |
| Status | **Selesai**. Halaman, rata-rata, dan dwibahasa berfungsi (`src/app/student/grades/client-page.tsx`; GET `/api/grades`). Nilai kuis masuk rekap begitu dikirim, dengan label "Dinilai otomatis", Tuntas/Belum tuntas, dan KKM per mapel. Nilai tugas masuk begitu guru menyimpan nilai (`feat/penilaian-tugas`); rekap memakai `Grade.percentage` (skala 0-100, sama dengan KKM) |

### 3.4 Orang Tua

#### FR-ORT-01 Login Orang Tua

| Atribut | Isi |
|---|---|
| Deskripsi | Orang tua masuk dengan email, password, dan role Orang Tua |
| Aktor | Orang Tua |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.d.1; Bab 1.6 |
| Prakondisi | Akun orang tua aktif |
| Alur utama | Sama dengan FR-ADM-01; tujuan `/dashboard/parent` |
| Kriteria penerimaan | Sama dengan FR-ADM-01 butir a-c; halaman tujuan tersedia (bukan 404) |
| Status | **Selesai**. Login PARENT diarahkan ke `/dashboard/parent` (`src/app/dashboard/parent/page.tsx`, dijaga `requireParent()`), dengan menu dan tombol Keluar (`fix/halaman-galat`). Sejak `feat/dashboard-orang-tua` halaman ini berisi daftar anak dan ringkasan perkembangan (FR-ORT-02); sejak `feat/orang-tua-tugas-nilai` menu orang tua berisi Beranda, Tugas, dan Nilai (FR-ORT-03, FR-ORT-04) |

#### FR-ORT-02 Lihat Perkembangan Pembelajaran Anak

| Atribut | Isi |
|---|---|
| Deskripsi | Orang tua melihat daftar anak yang terhubung dan ringkasan perkembangan tiap anak: kelas, jumlah materi tersedia, kuis yang sudah/belum dikerjakan, rata-rata nilai |
| Aktor | Orang Tua |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.d.2; Bab 1.6; Bab 1.4 butir c; Bab 1.2 butir 3 |
| Prakondisi | Orang tua login; minimal satu anak terhubung (FR-ADM-04) |
| Alur utama | 1) Buka dashboard orang tua. 2) Pilih anak. 3) Sistem menampilkan ringkasan |
| Kriteria penerimaan | a) Hanya anak yang terhubung yang tampil. b) Akses ke data siswa lain melalui URL atau API ditolak (403). c) Orang tua tanpa anak terhubung melihat pesan "Belum ada anak terhubung, hubungi admin". d) Data bersifat baca saja |
| Status | **Selesai** (`feat/api-orang-tua`, `feat/dashboard-orang-tua`). Halaman `/dashboard/parent` menampilkan anak yang tertaut; bila lebih dari satu, orang tua memilih anak lewat `?child=<id>` (KT-23 a). Untuk anak terpilih tampil kelas, blok fokus berisi tugas yang belum dikumpulkan, ketuntasan, dan nilai terbaru (dari GET `/grades`), lalu jumlah materi Terbit, kuis sudah dari total, dan rata-rata nilai, semuanya baca saja. Orang tua tanpa anak melihat "Belum ada anak terhubung, hubungi admin." (UJ-64); id anak lain di URL menampilkan "Siswa ini tidak terhubung ke akun Anda." tanpa data apa pun, dan API-nya 403 (UJ-63). GET `/api/parent/children` mengembalikan anak yang tertaut lewat `ParentStudent` (daftar kosong bila belum ada, dasar pesan UJ-64). GET `/api/parent/children/[studentId]/progress` mengembalikan kelas, jumlah materi Terbit, kuis sudah/belum dikerjakan, ketuntasan tugas, jumlah nilai, dan rata-rata (rumus yang sama dengan rekap siswa, `src/lib/progress.ts`). Anak yang tidak tertaut, id yang tidak ada, atau id tidak valid dijawab 403 (UJ-63). Kuis yang waktunya habis dinilai dulu sebelum dihitung (KT-20 a) |

#### FR-ORT-03 Pantau Ketuntasan Pengumpulan Tugas Anak

| Atribut | Isi |
|---|---|
| Deskripsi | Orang tua melihat daftar tugas anak dengan status: belum dikumpulkan, dikumpulkan tepat waktu, terlambat, sudah dinilai, serta persentase ketuntasan |
| Aktor | Orang Tua |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.d.3; Bab 1.6; Bab 1.2 butir 3 |
| Prakondisi | Seperti FR-ORT-02 |
| Alur utama | Pilih anak, buka tab Tugas |
| Kriteria penerimaan | a) Ketuntasan = jumlah tugas dikumpulkan / jumlah tugas kelas anak x 100%. b) Tugas melewati deadline yang belum dikumpulkan ditandai jelas. c) Status sama dengan yang dilihat siswa |
| Status | **Selesai** (`feat/api-orang-tua`, `feat/orang-tua-tugas-nilai`). Halaman `/parent/assignments` (menu Tugas orang tua, pemilih anak `?child=<id>`) mengelompokkan tugas anak menjadi Lewat tenggat, belum dikumpulkan (paling atas, tanggal dan label merah, kriteria b), Belum dikumpulkan, dan Sudah dikumpulkan, dengan ketuntasan di kepala halaman. Label status per tugas dihitung dengan fungsi yang sama dengan halaman tugas siswa (`DeadlineStateLabel`), termasuk label Terlambat pada tugas yang sudah dinilai (API menambahkan `isLate`), jadi sama persis dengan yang dilihat siswa (kriteria c). Tugas yang sudah dikumpulkan diberi label ketepatan waktu: "Tepat waktu" atau "Terlambat" (`SubmissionTiming`), di halaman orang tua maupun halaman tugas siswa (daftar dan detail). GET `/api/parent/children/[studentId]/assignments` mengembalikan tugas aktif di kelas anak dengan status `graded`, `late`, `onTime`, `overdue` (lewat tenggat, belum dikumpulkan), atau `pending`, serta ringkasan `total`, `submitted`, dan `completion` (dua desimal; `null` bila kelas belum punya tugas). Terpenuhi a) dan c): 3 dari 4 tugas menghasilkan 75 (UJ-65), urutan dan status sama dengan GET `/api/assignments` milik siswa. Isi jawaban dan berkas siswa tidak dikirim. GET `/api/assignments` tetap 403 untuk PARENT (UJ-77) |

#### FR-ORT-04 Lihat Perolehan Nilai Anak

| Atribut | Isi |
|---|---|
| Deskripsi | Orang tua melihat nilai tugas dan kuis anak per mapel, umpan balik guru, dan rata-rata |
| Aktor | Orang Tua |
| Prioritas | Wajib |
| Sumber | Bab 3.2.2 butir 1.d.4; Bab 1.6; Bab 1.4 butir c |
| Prakondisi | Seperti FR-ORT-02 |
| Alur utama | Pilih anak, buka tab Nilai |
| Kriteria penerimaan | a) Nilai sama dengan rekap siswa (FR-SIS-08). b) Hanya anak terhubung. c) Baca saja |
| Status | **Selesai** (`feat/api-orang-tua`, `feat/orang-tua-tugas-nilai`). Halaman `/parent/grades` (menu Nilai orang tua, juga dari tombol "Lihat nilai anak" di Beranda) menampilkan riwayat nilai tugas dan kuis per mapel, terbaru di atas, dengan rata-rata per mapel, KKM, Tuntas/Belum tuntas, penilai, dan umpan balik guru. Pengelompokan dan rata-rata memakai fungsi yang sama dengan rekap nilai siswa (`src/lib/grade-groups.ts`, kriteria a). Pilihan mapel `?mapel=<nama>` untuk melihat satu mapel saja, disetujui pemilik proyek 13 Des 2026 (tambahan cara melihat, tanpa data baru). GET `/api/parent/children/[studentId]/grades` mengembalikan nilai yang sama dengan GET `/api/grades` milik siswa itu (id, skor, persentase, mapel, KKM, judul, guru), ditambah umpan balik guru pada nilai tugas (UJ-66). Hanya GET (baca saja; metode lain 405) dan hanya anak tertaut |

### 3.5 Umum

#### FR-UMM-01 Dwibahasa Indonesia/Inggris (Language Switcher)

| Atribut | Isi |
|---|---|
| Deskripsi | Pengguna dapat mengganti bahasa antarmuka antara Indonesia dan Inggris dari halaman login dan navigasi |
| Aktor | Semua pengguna |
| Prioritas | Wajib |
| Sumber | Bab 1.6 |
| Prakondisi | Tidak ada |
| Alur utama | Klik tombol bahasa; seluruh label berganti; pilihan tersimpan |
| Kriteria penerimaan | a) Seluruh label, tombol, pesan galat, dan pesan konfirmasi di semua halaman berganti bahasa. b) Pilihan bertahan setelah reload dan login ulang di browser yang sama. c) Konten buatan pengguna (judul materi, soal) tidak diterjemahkan. d) Bahasa default Indonesia (KT-11) |
| Status | **Selesai** untuk halaman yang sudah ada. Tombol bahasa di halaman login dan header semua halaman (`src/components/language-toggle.tsx`); kamus `src/lib/dictionaries/id.ts` dan `en.ts` (tipe `Dictionary` memaksa kunci identik). Default `id`, pilihan disimpan di `localStorage` (`src/contexts/LanguageContext.tsx`). Semua teks halaman berasal dari kamus. Diuji: ganti EN ke ID di dashboard, tugas, kuis, nilai siswa; pilihan bertahan setelah pindah halaman dan muat ulang. Halaman 404, galat, dan galat login juga dwibahasa, dan deskripsi halaman ikut bahasa aktif (`fix/halaman-galat`). Halaman orang tua (Beranda, Tugas, Nilai) serta halaman Kelas dan Mata pelajaran admin juga mengambil teks dari kamus. Halaman Akun pengguna admin (`feat/admin-akun`) juga, termasuk bagian Anak yang terhubung di form akun orang tua (`feat/admin-tautan-orang-tua`) |

#### FR-UMM-02 Penilaian Otomatis Kuis Pilihan Ganda

| Atribut | Isi |
|---|---|
| Deskripsi | Server menghitung nilai kuis dengan rumus Bagian 4, menyimpan hasil, dan mengembalikannya ke siswa |
| Aktor | Sistem (dipicu Siswa) |
| Prioritas | Wajib |
| Sumber | Bab 1.4 butir b; Bab 1.6; Bab 2.1.4; Bab 3.3 |
| Prakondisi | FR-SIS-06 |
| Alur utama | Lihat pseudocode Bagian 4.2 |
| Kriteria penerimaan | Lihat Bagian 4.5 |
| Status | **Selesai** (`feat/penilaian-otomatis-kuis`). Fungsi murni `gradeQuiz` di `src/lib/grading.ts` dipanggil dari POST `/api/quizzes/[id]/submit`. Diuji dengan semua baris tabel 4.5 (17 kasus lulus) dan lewat API: 8 dari 10 = 80, 7 dari 9 = 77,78 (tersimpan 78), 37 dari 50 = 74 |

#### FR-UMM-03 Kontrol Akses Berbasis Role

| Atribut | Isi |
|---|---|
| Deskripsi | Setiap role hanya dapat mengakses halaman dan data miliknya. Pemeriksaan dilakukan di server untuk setiap halaman dan endpoint |
| Aktor | Sistem |
| Prioritas | Wajib |
| Sumber | **Turunan** dari Bab 1.6 (pembagian hak akses), Bab 3.2.2 butir 1 ("setiap pengguna memiliki hak akses yang berbeda"), dan Bab 3.2.2 butir 3 ("sesuai dengan hak akses masing-masing") |
| Prakondisi | Tidak ada |
| Alur utama | 1) Permintaan masuk. 2) Server membaca sesi. 3) Tanpa sesi: halaman dialihkan ke login, API mengembalikan 401. 4) Role tidak sesuai: halaman dialihkan ke dashboard role sendiri, API mengembalikan 403. 5) Data dibatasi pada kepemilikan (guru: mapel/kelas yang diampu; siswa: dirinya; orang tua: anak terhubung) |
| Kriteria penerimaan | a) Semua route `/admin/*`, `/dashboard/admin` hanya untuk ADMIN; `/teacher/*` hanya TEACHER; `/student/*` hanya STUDENT; `/parent/*`, `/dashboard/parent` hanya PARENT. b) API mengembalikan 401/403, bukan 500. c) Guru tidak dapat membuat konten untuk mapel/kelas yang tidak diampu. d) Akun yang dinonaktifkan kehilangan akses paling lambat pada permintaan berikutnya [Asumsi] (NFR-03) |
| Status | **Selesai** untuk halaman dan API yang ada. a) Semua `page.tsx` di `/admin/*`, `/teacher/*`, `/student/*`, `/parent/*`, dan `/dashboard/*` memanggil `requireAdmin()`, `requireTeacher()`, `requireStudent()`, atau `requireParent()` (`src/lib/auth-utils.ts`): tanpa sesi dialihkan ke login, role salah dialihkan ke dashboard sendiri (B5 dan B6 diperbaiki; UJ-73, UJ-74). b) Semua route API memakai `requireApiRole()` (`src/lib/api-guard.ts`): tanpa sesi 401, role salah 403 (B4 dan B14 diperbaiki di `fix/api-foundation`; UJ-75, UJ-76, UJ-77). c) Materi, tugas, dan kuis hanya bisa dibuat untuk mapel aktif yang diampu, dan kelas diambil dari mapel (`src/lib/ownership.ts`); isian tugas dan kuis divalidasi zod (B7 diperbaiki di `feat/validasi-kuis-server` dan `fix/validasi-tugas`). d) Status dan role akun dicek ulang ke basis data setiap kali sesi dibaca, dan sesi paling lama 8 jam (B8 diperbaiki di `fix/sesi-isactive`). Orang tua membaca data anak tertaut lewat `/api/parent/*` dan tetap 403 di API siswa (B9 diperbaiki di `feat/api-orang-tua`). Pemeriksaan ada di setiap halaman dan route, tanpa `middleware.ts`. Halaman dan API baru di langkah 21 sampai 25 juga wajib dijaga |

#### FR-UMM-04 Logout

| Atribut | Isi |
|---|---|
| Deskripsi | Pengguna mengakhiri sesi dari menu navigasi |
| Aktor | Semua pengguna yang login |
| Prioritas | Wajib |
| Sumber | **Turunan** |
| Prakondisi | Pengguna login |
| Alur utama | Klik Logout; sesi dihapus; pengguna diarahkan ke `/auth/login` |
| Kriteria penerimaan | a) Setelah logout, membuka halaman terproteksi mengarah ke login. b) Tombol Back browser tidak menampilkan data terproteksi yang baru |
| Status | **Selesai**. `signOut({ callbackUrl: '/auth/login' })` di sidebar dan menu akun (`src/components/app-shell.tsx`). Diuji: klik Keluar mengarah ke `/auth/login`, lalu membuka `/student/assignments` dialihkan ke login |

### 3.6 Ringkasan Status

| Status | Jumlah | ID |
|---|---|---|
| Selesai | 30 | FR-ADM-01, FR-ADM-02, FR-ADM-03, FR-ADM-04, FR-ADM-05, FR-ADM-06, FR-GRU-01, FR-GRU-02, FR-GRU-03, FR-GRU-04, FR-GRU-05, FR-GRU-06, FR-GRU-07, FR-GRU-08, FR-SIS-01, FR-SIS-02, FR-SIS-03, FR-SIS-04, FR-SIS-05, FR-SIS-06, FR-SIS-07, FR-SIS-08, FR-ORT-01, FR-ORT-02, FR-ORT-03, FR-ORT-04, FR-UMM-01, FR-UMM-02, FR-UMM-03, FR-UMM-04 |
| Sebagian | 0 | - |
| Belum | 0 | - |

---

## 4. Spesifikasi Algoritma Penilaian Otomatis (FR-UMM-02)

### 4.1 Rumus

Sesuai skripsi Bab 2.1.4 dan 3.3:

```
Skor = (Jumlah Jawaban Benar / Jumlah Seluruh Soal) x 100
```

Contoh dari skripsi: 8 jawaban benar dari 10 soal menghasilkan Skor = (8 / 10) x 100 = 80.

### 4.2 Pseudocode (dikutip apa adanya dari Bab 3.3 butir 3)

```
ALGORITMA PenilaianKuis
Deklarasi:
  total_soal    : integer
  jumlah_benar  : integer
  nilai_akhir   : real
  i             : integer
  jawaban_siswa : array of string
  kunci_jawaban : array of string
Deskripsi:
  Mulai
  jumlah_benar ← 0
  Terima jawaban_siswa
  Ambil kunci_jawaban dari basis data
  total_soal ← jumlah elemen kunci_jawaban
  Untuk i ← 1 sampai total_soal lakukan
      Jika jawaban_siswa[i] = kunci_jawaban[i] maka
        jumlah_benar ← jumlah_benar + 1
      Akhir Jika
  Akhir Untuk
  nilai_akhir ← (jumlah_benar / total_soal) × 100
  Simpan nilai_akhir ke basis data
  Tampilkan nilai_akhir kepada siswa
  Selesai
```

Hanya perataan spasi pada blok Deklarasi yang disesuaikan. Penerjemahan setiap baris ke struktur data aplikasi ada di Bagian 4.3.

### 4.3 Pemetaan ke Data

| Elemen pseudocode | Implementasi yang disyaratkan |
|---|---|
| `kunci_jawaban` | Untuk setiap `Question` aktif pada kuis (urut `orderIndex`), id `Answer` dengan `isCorrect = true` |
| `total_soal` | Jumlah `Question` aktif bertipe pilihan ganda pada kuis. Dihitung dari basis data, bukan dari jumlah jawaban yang dikirim klien |
| `jawaban_siswa[i]` | id `Answer` yang dipilih siswa untuk `Question` ke-i; `null` bila tidak dijawab |
| Perbandingan | `jawaban_siswa[i] = kunci_jawaban[i]` dibandingkan berdasarkan id opsi, bukan teks opsi |
| "simpan" | Dalam satu transaksi: (1) jawaban per soal ke tabel `QuizAnswer`; (2) `Submission` (`quizId`, `studentId`, `score`, `submittedAt`, `gradedAt = now`, `gradedBy = null`); (3) `Grade` (`quizId`, `subjectId`, `score`, `maxScore = 100`, `percentage` = `nilai_akhir` 2 desimal, `teacherId` = pembuat kuis). `Submission.score` dan `Grade.score` berisi `nilai_akhir` yang dibulatkan ke bilangan bulat (KT-03) |
| "tampilkan" | Respons API berisi `correct` (jumlah benar), `total` (jumlah soal), `score` (= `nilai_akhir` = `Grade.percentage`), `kkm`, dan `passed`; UI menampilkannya segera (FR-SIS-07) |

### 4.4 Aturan

1. **Lingkup**: hanya soal pilihan ganda dengan tepat satu kunci jawaban (Bab 2.1.4, 3.3). Skripsi menyatakan penilaian jawaban uraian atau esai pada kegiatan pembelajaran dilakukan secara manual oleh guru (Bab 3.3). Apakah soal uraian boleh menjadi bagian dari fitur kuis bergantung pada keputusan KT-01.
2. **Jawaban kosong** dihitung salah (bernilai 0), sesuai Bab 2.1.4.
3. **Tanpa bobot**: setiap soal bernilai sama. `Question.score` tidak dipakai dalam rumus (KT-02).
4. **Penilaian di server**: perhitungan hanya dilakukan di Route Handler. Kunci jawaban tidak pernah dikirim ke klien. Nilai yang dikirim klien diabaikan.
5. **Validasi masukan**: id soal yang bukan milik kuis tersebut dan id opsi yang bukan milik soal tersebut diabaikan (dianggap tidak dijawab).
6. **Hasil disimpan lalu ditampilkan langsung** kepada siswa tanpa menunggu guru (Bab 2.1.4).
7. **Skala**: hasil selalu 0-100. `Quiz.maxScore` ditetapkan 100 untuk semua kuis (KT-02).

### 4.5 Kriteria Penerimaan dan Contoh Uji

| Kasus | Jawaban benar | Total soal | Nilai mentah | Nilai disimpan (`Submission.score`, dibulatkan) | `Grade.percentage` |
|---|---|---|---|---|---|
| Contoh skripsi | 8 | 10 | 80 | 80 | 80.0 |
| Semua benar | 10 | 10 | 100 | 100 | 100.0 |
| Semua salah | 0 | 10 | 0 | 0 | 0.0 |
| Tidak menjawab sama sekali | 0 | 10 | 0 | 0 | 0.0 |
| Sebagian kosong | 6 (4 kosong) | 10 | 60 | 60 | 60.0 |
| Pecahan | 7 | 9 | 77,777... | 78 | 77.78 |
| Pecahan | 1 | 3 | 33,333... | 33 | 33.33 |
| Satu soal | 1 | 1 | 100 | 100 | 100.0 |

`Grade.percentage` untuk kuis adalah `nilai_akhir` dari pseudocode (jumlah_benar / total_soal x 100) yang dibulatkan ke 2 desimal, bukan hasil `score / maxScore x 100` dari skor yang sudah dibulatkan. Nilai yang ditampilkan kepada siswa, guru, dan orang tua, serta yang dipakai menghitung rata-rata, adalah `Grade.percentage` [Asumsi] (KT-03). Dengan aturan ini, kasus 7 dari 9 tampil 77,78 di semua halaman, sehingga FR-SIS-07 kriteria c terpenuhi.

### 4.6 Kasus Tepi

| Kasus | Perilaku yang disyaratkan |
|---|---|
| Kuis tanpa soal (`total_soal = 0`) | Dicegah di hulu: kuis tanpa soal tidak dapat disimpan (FR-GRU-05 kriteria a). Bila tetap terjadi, server menolak pengiriman dengan 422 dan tidak menghitung, untuk menghindari pembagian dengan nol. Pseudocode skripsi tidak menangani kasus ini [Asumsi] (KT-21) |
| Pembulatan | `Submission.score` bertipe `Int`. [Asumsi] Nilai dibulatkan ke bilangan bulat terdekat (0,5 ke atas). `Grade.percentage` (Float) menyimpan `nilai_akhir` sebelum pembulatan bilangan bulat, dengan 2 desimal, dan menjadi nilai yang ditampilkan (Bagian 4.5). Alternatif: ubah `Submission.score` menjadi Float/Decimal (KT-03) |
| Pengerjaan ulang | [Asumsi] Satu kali pengerjaan per siswa per kuis. Server menolak pengiriman kedua dengan 409. Perlu constraint unik (`studentId`, `quizId`) (KT-04) |
| Pengiriman ganda bersamaan | Constraint unik dan transaksi mencegah dua `Submission` |
| Soal dengan 0 atau >1 kunci | Dicegah saat pembuatan (FR-GRU-06). Bila terjadi, soal tersebut tidak dapat dinilai dan kuis tidak dapat dikerjakan [Asumsi] (KT-21) |
| Soal diubah setelah ada pengerjaan | Kuis yang sudah dimulai atau dikerjakan siswa (ada baris `Submission`) tidak dapat diubah soal, kunci, maupun batas waktunya (409), dan tidak dapat dihapus; hanya judul, deskripsi, dan status aktif yang bisa diubah (KT-21 a, diputuskan 9 Des 2026) |
| Waktu habis (`timeLimit`) | Jawaban yang sudah dipilih dikirim otomatis; sisanya dianggap kosong. Server menolak pengiriman yang melewati `startedAt` + `timeLimit` + toleransi 60 detik dengan 409 (KT-20 a). Pengerjaan yang tidak pernah terkirim sampai batas itu (mis. perangkat mati, browser ditutup) dinilai server dari jawaban yang sudah tersimpan (`Submission.draftAnswers`); soal yang belum dijawab dihitung salah dan `submittedAt` diisi batas waktu. Penilaian ini dijalankan saat daftar kuis atau nilai dibuka (siswa atau guru) dan saat ada permintaan mulai, simpan, atau kirim yang terlambat. Kiriman yang terlambat tidak dipakai; yang dinilai jawaban tersimpan [Asumsi, disetujui 9 Des 2026] |
| Tipe TRUE_FALSE / SHORT_ANSWER | Tidak ada lagi: enum hanya MULTIPLE_CHOICE dan server menolak tipe lain dengan 400 (KT-01 a) |

### 4.7 Ketidaksesuaian dengan Kode Saat Ini

1. ~~Algoritma belum diimplementasikan.~~ Diimplementasikan di `feat/penilaian-otomatis-kuis` (`src/lib/grading.ts`, POST `/api/quizzes/[id]/submit`).
2. ~~Tidak ada tabel jawaban per soal.~~ Tabel `QuizAnswer` dibuat di `feat/validasi-kuis-server` dan diisi saat kirim kuis sejak `feat/penilaian-otomatis-kuis`.
3. ~~UI guru mengirim `score: 10` sebagai bobot.~~ Diperbaiki di `feat/validasi-kuis-server`: UI tidak lagi mengirim bobot dan server mengabaikannya; kolom `Question.score` (default 10) tidak dipakai rumus.
4. ~~Seed mengisi `Quiz.maxScore = 50` dan skor kuis acak.~~ Diperbaiki di `chore/seed-mts`: semua kuis seed bernilai maksimum 100 dan tidak ada skor kuis palsu.
5. ~~Seed membuat 1 soal per kuis dengan 1 opsi.~~ Diperbaiki di `chore/seed-mts`: 4 kuis, masing-masing 10 soal pilihan ganda dengan 4 opsi dan tepat 1 kunci.
6. ~~Server tidak memvalidasi jumlah kunci (B10).~~ Diperbaiki di `feat/validasi-kuis-server`: soal tanpa tepat satu kunci ditolak 400.
7. ~~Tidak ada constraint unik (`studentId`, `quizId`).~~ Ditambahkan di `feat/validasi-kuis-server`.
8. ~~`Grade` untuk kuis tidak pernah dibuat.~~ Dibuat dalam transaksi kirim kuis sejak `feat/penilaian-otomatis-kuis`; seed tetap hanya membuat `Grade` untuk tugas.

---

## 5. Kebutuhan Data

Sumber kebenaran: `prisma/schema.prisma`. Basis data PostgreSQL; nama tabel fisik sama dengan nama model. Semua primary key bertipe `String` (UUID, `@default(uuid())`). Kolom `createdAt` default `now()`; `updatedAt` diperbarui otomatis oleh Prisma.

Keterangan kolom Kunci: PK = primary key, FK = foreign key, UQ = unik, IX = berindeks. Cascade, SetNull, dan Restrict adalah aturan `onDelete` relasinya.

Aturan hapus (KT-26, `fix/cascade-hapus`): relasi ke data belajar (materi, tugas, kuis, pengumpulan, jawaban kuis, nilai) dan relasi mapel ke kelas memakai Restrict, jadi basis data menolak menghapus guru, siswa, kelas, mapel, tugas, atau kuis yang masih punya data itu. Kelas yang masih punya mapel juga ditolak; mapel yang masih kosong dihapus lebih dulu, atau kelasnya dinonaktifkan. Record seperti itu hanya bisa dinonaktifkan (`isActive`), dan API hapus membalas 409 dengan saran menonaktifkan (`isDeleteBlocked` di `src/lib/delete-guard.ts`; dipakai hapus tugas, kuis, kelas (`feat/admin-kelas`), mapel (`feat/admin-mapel`), dan akun (`feat/admin-akun`: guru yang masih mengampu mapel, membuat materi, tugas, atau kuis, atau sudah menilai, dan siswa yang sudah mengumpulkan atau punya nilai dibalas 409; akun orang tua selalu bisa dihapus)). Cascade hanya dipakai untuk bagian dari record yang sama: profil milik akun, soal dan opsi milik kuis, jawaban kuis milik pengumpulan, dan tautan orang tua-anak (akun orang tua boleh dihapus, begitu pula siswa yang belum punya data belajar; yang hilang hanya tautannya, dan form hapus akun menyebutkannya). Relasi siswa-kelas (M:N implisit) selalu Cascade di Prisma, jadi API hapus kelas (FR-ADM-06) menghitung siswanya sendiri setelah baris kelas dikunci (`FOR UPDATE`) dan menolak kelas yang masih punya siswa dengan 409.

### 5.1 Kamus Data

#### 5.1.1 User

| Field | Tipe | Null | Default | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | String (UUID) | Tidak | uuid() | PK | |
| email | String | Tidak | | UQ, IX | Email login |
| password | String | Tidak | | | Hash bcrypt |
| name | String | Tidak | | | Nama lengkap |
| role | UserRole | Tidak | | IX | ADMIN, TEACHER, STUDENT, PARENT |
| isActive | Boolean | Tidak | true | | Akun nonaktif tidak dapat login |
| createdAt | DateTime | Tidak | now() | | |
| updatedAt | DateTime | Tidak | auto | | |

#### 5.1.2 TeacherProfile

| Field | Tipe | Null | Default | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | String | Tidak | uuid() | PK | |
| userId | String | Tidak | | FK User.id, UQ, Cascade | |
| createdAt, updatedAt | DateTime | Tidak | | | |

Tidak ada atribut kepegawaian (misalnya NIP), sesuai ERD skripsi (KT-12 b, diputuskan 14 Des 2026).

#### 5.1.3 StudentProfile

| Field | Tipe | Null | Default | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | String | Tidak | uuid() | PK | |
| userId | String | Tidak | | FK User.id, UQ, Cascade | |
| createdAt, updatedAt | DateTime | Tidak | | | |

Tidak ada NIS/NISN, sesuai ERD skripsi (KT-12 b).

#### 5.1.4 ParentProfile

| Field | Tipe | Null | Default | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | String | Tidak | uuid() | PK | |
| userId | String | Tidak | | FK User.id, UQ, Cascade | |
| createdAt, updatedAt | DateTime | Tidak | | | |

Tidak ada nomor telepon, sesuai ERD skripsi (KT-12 b).

#### 5.1.5 ParentStudent

| Field | Tipe | Null | Default | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | String | Tidak | uuid() | PK | |
| parentId | String | Tidak | | FK ParentProfile.id, Cascade | |
| studentId | String | Tidak | | FK StudentProfile.id, Cascade | |
| createdAt | DateTime | Tidak | now() | | |
| | | | | UQ (parentId, studentId) | Mencegah tautan ganda |

#### 5.1.6 Class

| Field | Tipe | Null | Default | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | String | Tidak | uuid() | PK | |
| name | String | Tidak | | | Nama rombel, mis. "VII-A" |
| gradeLevel | Int | Tidak | | IX | Komentar skema dan seed sudah 7, 8, 9 (`chore/seed-mts`). API kelas admin menolak tingkat selain 7, 8, 9 dengan 400 sejak `feat/admin-kelas` (KT-07 a, UJ-17); basis data belum punya CHECK, jadi baris lama di luar 7-9 tetap tampil apa adanya |
| academicYear | String | Tidak | | | Mis. "2026/2027". Seed memakai "2026/2027" |
| isActive | Boolean | Tidak | true | | |
| createdAt, updatedAt | DateTime | Tidak | | | |

#### 5.1.7 _ClassToStudentProfile (tabel join implisit Prisma)

| Field | Tipe | Null | Kunci | Keterangan |
|---|---|---|---|---|
| A | String | Tidak | FK Class.id, Cascade | Dibuat otomatis oleh Prisma untuk relasi `Class.students` / `StudentProfile.classes` |
| B | String | Tidak | FK StudentProfile.id, Cascade | Pasangan (A, B) unik. Relasi implisit Prisma selalu Cascade; kelas yang masih punya siswa ditolak di API hapus kelas (KT-26) |

Tabel ini tidak tertulis di `schema.prisma` tetapi ada di basis data dan harus muncul di LRS. **[Sesuaikan]** Bila satu siswa hanya satu kelas (Asumsi 2.6 butir 3), relasi dapat diubah menjadi `StudentProfile.classId` (N:1) (KT-07).

#### 5.1.8 Subject

| Field | Tipe | Null | Default | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | String | Tidak | uuid() | PK | |
| name | String | Tidak | | | Mis. "IPA". Nama yang sama di kelas yang sama ditolak API admin (409, tanpa membedakan huruf besar dan kecil; KT-27) |
| description | String | Ya | | | Maks. 500 karakter |
| classId | String | Tidak | | FK Class.id, Restrict, IX | Mapel terikat ke satu kelas (KT-08 a). Hanya bisa diganti selama mapel belum punya materi, tugas, kuis, atau nilai |
| teacherId | String | Ya | | FK TeacherProfile.id, SetNull, IX | Guru pengampu, boleh kosong (KT-27). Mengacu ke `TeacherProfile.id`, berbeda dengan tabel lain (B3). API tidak pernah memicu SetNull ini: akun guru yang masih mengampu mapel tidak bisa dihapus (KT-28) |
| kkm | Int | Tidak | 75 | | KKM mapel, skala 0-100 (KT-13), diubah admin di form mapel (KT-27). 75 adalah angka sementara [Asumsi] sampai sekolah memberi angka resmi per mapel |
| isActive | Boolean | Tidak | true | | |
| createdAt, updatedAt | DateTime | Tidak | | | |

#### 5.1.9 Material

| Field | Tipe | Null | Default | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | String | Tidak | uuid() | PK | |
| title | String | Tidak | | | |
| description | String | Ya | | | |
| fileUrl | String | Ya | | | URL berkas atau video |
| fileType | MaterialType | Ya | | | PDF, VIDEO, TEXT, IMAGE. **[Sesuaikan]** IMAGE tidak disebut skripsi (KT-10) |
| content | String | Ya | | | Isi materi teks |
| subjectId | String | Tidak | | FK Subject.id, Restrict, IX | |
| teacherId | String | Tidak | | FK User.id, Restrict, IX | Pembuat materi (User.id) |
| classId | String | Tidak | | FK Class.id, Restrict, IX | Redundan dengan `Subject.classId` |
| status | MaterialStatus | Tidak | DRAFT | IX | |
| isActive | Boolean | Tidak | true | | |
| createdAt, updatedAt | DateTime | Tidak | | | |

#### 5.1.10 Assignment

| Field | Tipe | Null | Default | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | String | Tidak | uuid() | PK | |
| title | String | Tidak | | | |
| description | String | Ya | | | |
| subjectId | String | Tidak | | FK Subject.id, Restrict, IX | |
| classId | String | Tidak | | FK Class.id, Restrict, IX | |
| teacherId | String | Tidak | | FK User.id, Restrict | |
| deadline | DateTime | Tidak | | IX | FR-GRU-04 |
| maxScore | Int | Tidak | 100 | | Nilai maksimum tugas |
| submissionType | SubmissionType | Tidak | | | FILE, TEXT, BOTH |
| instructions | String | Ya | | | |
| attachmentUrl | String | Ya | | | Alamat lampiran guru di penyimpanan (KT-24) |
| isActive | Boolean | Tidak | true | | |
| createdAt, updatedAt | DateTime | Tidak | | | |

#### 5.1.11 Quiz

| Field | Tipe | Null | Default | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | String | Tidak | uuid() | PK | |
| title | String | Tidak | | | |
| description | String | Ya | | | |
| subjectId | String | Tidak | | FK Subject.id, Restrict, IX | |
| classId | String | Tidak | | FK Class.id, Restrict, IX | |
| teacherId | String | Tidak | | FK User.id, Restrict | |
| timeLimit | Int | Ya | | | Menit |
| maxScore | Int | Tidak | 100 | | Selalu 100 sesuai rumus (KT-02 a). Server mengisi 100 dan mengabaikan nilai dari klien |
| passingScore | Int | Tidak | 60 | | Tidak dipakai. KKM diambil dari `Subject.kkm` (KT-13); server mengabaikan nilai dari klien |
| isActive | Boolean | Tidak | true | | |
| createdAt, updatedAt | DateTime | Tidak | | | |

#### 5.1.12 Question

| Field | Tipe | Null | Default | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | String | Tidak | uuid() | PK | |
| quizId | String | Tidak | | FK Quiz.id, Cascade, IX | |
| questionText | String | Tidak | | | |
| questionType | QuestionType | Tidak | MULTIPLE_CHOICE | | Enum hanya berisi MULTIPLE_CHOICE (KT-01) |
| score | Int | Tidak | 10 | | Bobot tidak dipakai rumus dan nilai dari klien diabaikan (KT-02) |
| orderIndex | Int | Tidak | 0 | | Urutan soal |
| isActive | Boolean | Tidak | true | | |
| createdAt | DateTime | Tidak | now() | | |

#### 5.1.13 Answer (opsi jawaban dan kunci)

| Field | Tipe | Null | Default | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | String | Tidak | uuid() | PK | |
| questionId | String | Tidak | | FK Question.id, Cascade, IX | |
| answerText | String | Tidak | | | Teks opsi |
| isCorrect | Boolean | Tidak | false | IX | Penanda kunci jawaban. Tepat satu `true` per soal dijamin validasi server (`src/lib/schemas/quiz.ts`, sejak `feat/validasi-kuis-server`) |
| orderIndex | Int | Tidak | 0 | | Urutan opsi (A, B, C, D) |
| createdAt | DateTime | Tidak | now() | | |

Tabel ini menyimpan opsi jawaban buatan guru, bukan jawaban siswa.

#### 5.1.14 Submission

| Field | Tipe | Null | Default | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | String | Tidak | uuid() | PK | |
| studentId | String | Tidak | | FK StudentProfile.id, Restrict, IX | |
| assignmentId | String | Ya | | FK Assignment.id, Restrict, IX | Diisi untuk pengumpulan tugas |
| quizId | String | Ya | | FK Quiz.id, Restrict, IX | Diisi untuk pengerjaan kuis |
| submissionText | String | Ya | | | Jawaban teks tugas |
| fileUrl | String | Ya | | | Berkas tugas |
| score | Int | Ya | | | Nilai tugas (manual) atau kuis (otomatis). Lihat KT-03 |
| feedback | String | Ya | | | Umpan balik guru (FR-GRU-08) |
| gradedBy | String | Ya | | FK User.id, Restrict | Guru penilai; `null` untuk kuis otomatis. Dulu SetNull; kini Restrict supaya penilai tidak hilang (KT-26) |
| startedAt | DateTime | Ya | | | Waktu siswa memulai kuis; dasar hitung mundur dan batas kirim (KT-20). Kosong untuk tugas |
| submittedAt | DateTime | Ya | now() | | Kosong selama kuis masih dikerjakan; terisi saat dikirim, atau batas waktu bila dinilai otomatis karena waktu habis |
| draftAnswers | Json | Ya | | | Pilihan jawaban kuis yang tersimpan selama dikerjakan (`{ idSoal: { a: idOpsi, t: waktu dipilih } }`); per soal pilihan terbaru yang disimpan. Dinilai bila waktu habis tanpa dikirim, lalu dikosongkan (KT-20 a) |
| gradedAt | DateTime | Ya | | | |
| isLate | Boolean | Tidak | false | | Dikumpulkan setelah deadline |

Constraint unik (`studentId`, `quizId`) sudah ada (`feat/validasi-kuis-server`, KT-04): satu pengerjaan per siswa per kuis. Constraint unik (`studentId`, `assignmentId`) sudah ada (`feat/pengumpulan-tugas-teks`, KT-06): satu pengumpulan per siswa per tugas; kirim ulang menimpa baris yang sama selama belum dinilai. Kedua constraint tidak saling bentrok karena PostgreSQL menganggap NULL berbeda. Pastikan tepat satu dari `assignmentId`/`quizId` terisi (validasi aplikasi).

#### 5.1.15 Grade

| Field | Tipe | Null | Default | Kunci | Keterangan |
|---|---|---|---|---|---|
| id | String | Tidak | uuid() | PK | |
| studentId | String | Tidak | | FK StudentProfile.id, Restrict, IX | |
| subjectId | String | Tidak | | FK Subject.id, Restrict, IX | |
| assignmentId | String | Ya | | FK Assignment.id, Restrict | |
| quizId | String | Ya | | FK Quiz.id, Restrict | |
| score | Int | Tidak | | | |
| maxScore | Int | Tidak | | | |
| percentage | Float | Tidak | | IX | Nilai yang ditampilkan dan dirata-rata (KT-03). Tugas: score / maxScore x 100. Kuis: `nilai_akhir` = jumlah_benar / total_soal x 100, 2 desimal, dihitung sebelum `score` dibulatkan (Bagian 4.5) |
| gradeLetter | String | Ya | | | **[Sesuaikan]** Nilai huruf tidak dibahas skripsi; seed tidak lagi mengisinya (KT-13) |
| teacherId | String | Tidak | | FK User.id, Restrict | Guru pemberi nilai / pembuat kuis |
| createdAt, updatedAt | DateTime | Tidak | | | |

Nilai tersimpan di `Submission.score` (detail) dan `Grade` (rekap, KT-14 a). Keduanya ditulis dalam satu transaksi, baik oleh penilaian otomatis kuis maupun penilaian tugas oleh guru. Constraint unik (`studentId`, `assignmentId`) dan (`studentId`, `quizId`) di `Grade` (`feat/penilaian-tugas`): satu baris rekap per siswa per tugas atau kuis; mengubah nilai tugas memperbarui baris yang sama.

#### 5.1.16 QuizAnswer (jawaban siswa per soal)

| Field | Tipe | Null | Kunci | Keterangan |
|---|---|---|---|---|
| id | String | Tidak | PK | |
| submissionId | String | Tidak | FK Submission.id, Cascade | |
| questionId | String | Tidak | FK Question.id, Restrict | |
| answerId | String | Ya | FK Answer.id, Restrict | `null` = tidak dijawab. Dulu SetNull; kini Restrict supaya pilihan siswa tidak hilang diam-diam (KT-26) |
| isCorrect | Boolean | Tidak | | Hasil perbandingan saat dinilai (salinan untuk audit) |
| | | | UQ (submissionId, questionId) | |

Diperlukan agar `jawaban_siswa[i]` pada pseudocode Bab 3.3 tersimpan dan dapat diaudit. Tabel sudah dibuat di `feat/validasi-kuis-server`; diisi saat siswa mengirim kuis (FR-SIS-06).

### 5.2 Enum

| Enum | Nilai | Catatan |
|---|---|---|
| UserRole | ADMIN, TEACHER, STUDENT, PARENT | Sesuai skripsi |
| MaterialType | PDF, VIDEO, TEXT, IMAGE | IMAGE di luar skripsi (KT-10) |
| MaterialStatus | DRAFT, PUBLISHED | Turunan |
| SubmissionType | FILE, TEXT, BOTH | Turunan |
| QuestionType | MULTIPLE_CHOICE | TRUE_FALSE dan SHORT_ANSWER dihapus (KT-01 a) |

### 5.3 Relasi dan Kardinalitas (untuk ERD/LRS)

| Relasi | Kardinalitas | Melalui |
|---|---|---|
| User - TeacherProfile | 1 : 0..1 | TeacherProfile.userId (UQ) |
| User - StudentProfile | 1 : 0..1 | StudentProfile.userId (UQ) |
| User - ParentProfile | 1 : 0..1 | ParentProfile.userId (UQ) |
| ParentProfile - StudentProfile | M : N | ParentStudent |
| Class - StudentProfile | M : N | _ClassToStudentProfile |
| Class - Subject | 1 : N | Subject.classId |
| TeacherProfile - Subject | 1 : N (opsional) | Subject.teacherId |
| Subject - Material / Assignment / Quiz / Grade | 1 : N | subjectId |
| Class - Material / Assignment / Quiz | 1 : N | classId |
| User (guru) - Material / Assignment / Quiz | 1 : N | teacherId |
| User (guru) - Grade | 1 : N | Grade.teacherId |
| User (guru) - Submission | 1 : N (opsional) | Submission.gradedBy |
| Quiz - Question | 1 : N | Question.quizId |
| Question - Answer | 1 : N | Answer.questionId |
| StudentProfile - Submission | 1 : N | Submission.studentId |
| StudentProfile - Grade | 1 : N | Grade.studentId |
| Assignment / Quiz - Submission | 1 : N (opsional) | assignmentId / quizId |
| Assignment / Quiz - Grade | 1 : N (opsional) | assignmentId / quizId |
| Submission - QuizAnswer | 1 : N | QuizAnswer.submissionId |
| Question - QuizAnswer | 1 : N | QuizAnswer.questionId |
| Answer - QuizAnswer | 1 : N (opsional) | QuizAnswer.answerId |

### 5.4 Ringkasan Penyesuaian Skema

| No | Penyesuaian | Terkait |
|---|---|---|
| 1 | Batasi `Class.gradeLevel` ke 7, 8, 9; perbarui komentar dan seed (komentar dan seed selesai di `chore/seed-mts`; validasi di API kelas admin sejak `feat/admin-kelas`) | FR-ADM-06, KT-07 |
| 2 | Tambah tabel `QuizAnswer`. **Selesai** (`feat/validasi-kuis-server`) | FR-SIS-06, FR-UMM-02 |
| 3 | Unik (`studentId`, `quizId`) dan (`studentId`, `assignmentId`) di `Submission`. Kuis **selesai** (`feat/validasi-kuis-server`); tugas **selesai** (`feat/pengumpulan-tugas-teks`) | KT-04, KT-06 |
| 4 | Tetapkan `Quiz.maxScore = 100`; abaikan atau hapus `Question.score`. **Selesai** (server selalu 100, bobot diabaikan) | KT-02 |
| 5 | Batasi `questionType` ke MULTIPLE_CHOICE. **Selesai** (enum dan validasi server) | KT-01 |
| 6 | Seragamkan rujukan guru (User.id vs TeacherProfile.id). **Tidak dikerjakan, dicatat sebagai keterbatasan.** `Subject.teacherId` berarti guru pengampu dan merujuk `TeacherProfile`, jadi hanya akun guru yang bisa mengampu. `teacherId` di `Material`, `Assignment`, `Quiz`, dan `Grade` berarti akun pembuat atau pemberi nilai dan merujuk `User`, karena materi juga bisa dibuat admin. Keduanya sah dan terhubung lewat `TeacherProfile.userId` yang unik; yang membingungkan hanya namanya yang sama | B3 |
| 7 | Perbarui seed: kelas VII-IX, mapel IPA, kuis multi-soal dengan 4 opsi, tahun ajaran 2026/2027. **Selesai** (`chore/seed-mts`). Materi seed berupa teks; materi video, dokumen, dan gambar dibuat guru lewat form sejak `feat/materi-video-dokumen` (KT-09) | FR-ADM-06, FR-GRU-02 |
| 8 | Buat folder migrasi (`prisma migrate`) agar perubahan skema terlacak. **Selesai** (`fix/nfr-tersisa`): migrasi awal `0_init`, perubahan berikutnya lewat `npm run db:migrate`. Keputusan 16 Des 2026 untuk tetap memakai `prisma db push` diganti 17 Des 2026 | NFR-11 |

---

## 6. Kebutuhan Antarmuka Eksternal

### 6.1 Antarmuka Pengguna

Ketentuan umum: setiap halaman terproteksi menampilkan navigasi per role (`src/components/app-shell.tsx`), Language Switcher, nama pengguna, dan tombol Logout. Tata letak responsif (NFR-09).

| Role | Route | File | Fungsi | Status | FR |
|---|---|---|---|---|---|
| Publik | `/auth/login` | `src/app/auth/login/page.tsx` | Pilih role, email, password, switcher | Ada | FR-*-01, FR-UMM-01 |
| Semua | `/` | `src/app/page.tsx` | Redirect per role | Ada | FR-UMM-03 |
| Admin | `/dashboard/admin` | `src/app/dashboard/admin/*` | Angka ringkas dari GET `/api/admin/stats` (`feat/admin-statistik`, KT-15 b): blok fokus berisi jumlah akun guru, siswa, dan orang tua (akun nonaktif ikut dihitung dan disebut terpisah) dengan tombol Kelola akun; di bawahnya jumlah kelas dan mapel, aktif dan nonaktif, masing-masing mengarah ke halaman kelolanya | Ada (guard ADMIN) | FR-UMM-03 |
| Admin | `/admin/users` | `src/app/admin/users/*` | Tab Guru, Siswa, Orang tua (`?peran=guru`, `siswa`, `orangtua`): tambah, ubah, reset kata sandi, nonaktifkan, dan hapus akun; cari nama atau email (orang tua juga menurut nama anak); saring siswa per kelas; pindah kelas siswa; hubungkan dan lepas anak di form akun orang tua | Ada (`feat/admin-akun`, `feat/admin-tautan-orang-tua`) | FR-ADM-02, 03, 04 |
| Admin | `/admin/classes` | `src/app/admin/classes/*` | Tambah, ubah, nonaktifkan, dan hapus kelas VII-IX | Ada (`feat/admin-kelas`) | FR-ADM-06 |
| Admin | `/admin/subjects` | `src/app/admin/subjects/*` | Pilih kelas, tambah, ubah, nonaktifkan, dan hapus mapel; tetapkan guru pengampu dan KKM | Ada (`feat/admin-mapel`) | FR-ADM-05 |
| Admin | `/admin/analytics` | | Statistik | Tidak dibuat (KT-15 b); tidak ada di skripsi. Penggantinya angka ringkas di `/dashboard/admin` | - |
| Guru | `/dashboard/teacher` | `src/app/dashboard/teacher/*` | Ringkasan tugas aktif dan yang menunggu dinilai | Ada, dari data nyata | - |
| Guru | `/teacher/materials` | `src/app/teacher/materials/page.tsx` | Daftar, tambah, ubah, hapus materi Teks, Dokumen, Video, dan Gambar | Selesai | FR-GRU-02 |
| Guru | `/teacher/assignments` | `src/app/teacher/assignments/*` | Daftar, buat, ubah, nonaktifkan, hapus tugas | Selesai | FR-GRU-03, 04 |
| Guru | `/teacher/assignments/[id]` | `src/app/teacher/assignments/[id]/*` | Daftar pengumpulan, beri dan ubah nilai serta umpan balik | Ada | FR-GRU-08 |
| Guru | `/teacher/quizzes` | `src/app/teacher/quizzes/*` | Daftar, buat, ubah, nonaktifkan, dan hapus kuis; hasil per siswa | Ada | FR-GRU-05, 06, 07 |
| Guru | `/teacher/quizzes/[id]` | `src/app/teacher/quizzes/[id]/*` | Hasil kuis per siswa | Ada | FR-GRU-07 |
| Guru | `/teacher/grades` | `src/app/teacher/grades/*` | Rekap nilai kelas yang diampu | Ada | FR-GRU-07, 08 |
| Siswa | `/dashboard/student` | `src/app/dashboard/student/*` | Ringkasan tugas, kuis, dan nilai | Ada, dari data nyata | - |
| Siswa | `/student/materials` | `src/app/student/materials/page.tsx` | Daftar dan buka materi: teks, dokumen, video, gambar | Selesai | FR-SIS-02 |
| Siswa | `/student/assignments` | `src/app/student/assignments/*` | Daftar dan kumpulkan tugas | Ada (jawaban teks dan unggah berkas) | FR-SIS-03, 04 |
| Siswa | `/student/quizzes` | `src/app/student/quizzes/*` | Kerjakan, kirim, lihat nilai kuis | Ada | FR-SIS-05, 06, 07 |
| Siswa | `/student/grades` | `src/app/student/grades/*` | Rekap nilai | Ada | FR-SIS-08 |
| Orang Tua | `/dashboard/parent` | `src/app/dashboard/parent/*` | Daftar anak, pemilih anak (`?child=<id>`), dan ringkasan | Ada | FR-ORT-01, 02 |
| Orang Tua | `/parent/children` | Tidak dibuat | Daftar anak terhubung | Digabung ke `/dashboard/parent` (pemilih anak) | FR-ORT-02 |
| Orang Tua | `/parent/assignments` | `src/app/parent/assignments/*` | Tugas anak: status dan ketuntasan | Ada | FR-ORT-03 |
| Orang Tua | `/parent/grades` | `src/app/parent/grades/*` | Nilai anak per mapel, umpan balik, rata-rata, pilihan mapel | Ada | FR-ORT-04 |
| Orang Tua | `/parent/progress` | Tidak dibuat | Ketuntasan tugas dan nilai per anak | Dipecah menjadi `/parent/assignments` dan `/parent/grades` (menu Tugas dan Nilai) | FR-ORT-03, 04 |
| Publik | `/auth/error` | `src/app/auth/error/page.tsx` | Halaman galat NextAuth | Ada (`fix/halaman-galat`) | - |

### 6.2 Antarmuka Perangkat Lunak (API Route Next.js)

Semua endpoint berformat JSON. Status: 200/201 sukses, 400 input tidak valid, 401 belum login, 403 role/kepemilikan tidak sesuai, 404 tidak ditemukan, 409 konflik (duplikat), 422 tidak dapat diproses.

#### 6.2.1 Endpoint yang Sudah Ada

| Method | Path | Role | Fungsi | Catatan |
|---|---|---|---|---|
| GET, POST | `/api/auth/[...nextauth]` | Publik | Login, logout, sesi | NextAuth |
| GET | `/api/materials` | TEACHER, ADMIN | Daftar materi | 401 tanpa sesi, 403 role lain |
| POST | `/api/materials` | TEACHER, ADMIN | Buat materi. `fileType` kosong berarti `TEXT`; `VIDEO` wajib `fileUrl` (tautan http/https); `PDF` (Dokumen) dan `IMAGE` wajib `filePath` dari `/api/materials/upload`; Teks tidak menerima keduanya. Admin hanya bisa membuat Teks dan Video, karena alamat unggah hanya untuk guru | Divalidasi zod (`src/lib/schemas/material.ts`) dan `planMaterialFile`, 201 bila tersimpan, 400 dengan nama field (`fileUrl` atau `filePath` bila tidak cocok dengan jenis materi, jenis berkasnya tidak diterima (NFR-16), berkas belum terunggah, kosong, atau bukan dari folder `materi/<id guru>/` pengirim), 403 untuk mapel yang tidak diampu, 503 `storage_unavailable`; `classId` diambil dari mapel |
| PATCH | `/api/materials/[id]` | TEACHER | Ubah sebagian: `title`, `description`, `content`, `fileType`, `fileUrl` (tautan video), `filePath` (berkas baru), `status` (FR-GRU-02 d). Divalidasi zod (`updateMaterialSchema`); `subjectId` diabaikan karena mapel dan kelas tetap; ringkasan dan isi yang kosong atau null dikosongkan. Tautan atau berkas yang tidak dikirim tetap dipakai selama jenisnya sama; jenis Teks melepas berkas. Berkas lama yang diganti atau dilepas dihapus dari penyimpanan bila ada di folder materi guru itu dan tidak dipakai materi lain | 403 bila bukan pembuat materi, 404 bila tidak ada, 400 dengan nama field atau bila tidak ada yang diubah, 503 `storage_unavailable` |
| DELETE | `/api/materials/[id]` | TEACHER | Hapus materi permanen (FR-GRU-02 d); tidak ada data siswa yang merujuk materi, jadi selalu bisa dihapus. Berkas unggahannya ikut dihapus dengan aturan yang sama dengan PATCH | 403 bila bukan pembuat materi, 404 bila tidak ada |
| POST | `/api/materials/upload` | TEACHER | Meminta alamat unggah berkas materi Dokumen atau Gambar (FR-GRU-02, KT-09). Body `{ fileName }`; balasan `{ uploadUrl, filePath }` dengan `filePath` di folder `materi/<id guru>/` | 201, 400 nama tidak valid atau jenis berkas tidak diterima (NFR-16), 503 `storage_unavailable` |
| GET | `/api/student/materials` | STUDENT | Materi Terbit kelas siswa | 401 tanpa sesi, 403 role lain |
| GET | `/api/assignments` | TEACHER, STUDENT | Daftar tugas; untuk siswa beserta kiriman miliknya (jawaban, `isLate`, nilai, umpan balik), untuk guru beserta `isLate` tiap kiriman | |
| POST | `/api/assignments/upload` | TEACHER | Meminta alamat unggah lampiran tugas (FR-GRU-03, KT-24). Body `{ fileName }`; balasan `{ uploadUrl, filePath }` | 201, 400 nama tidak valid atau jenis berkas tidak diterima (NFR-16), 503 `storage_unavailable` |
| POST | `/api/assignments` | TEACHER | Buat tugas | Divalidasi zod (`src/lib/schemas/assignment.ts`), 201 bila tersimpan, 400 dengan nama field, 403 untuk mapel yang tidak diampu; `classId` dari body diabaikan; `attachmentPath` opsional, harus berkas yang diunggah guru itu sendiri |
| POST | `/api/assignments/[id]/upload` | STUDENT | Meminta alamat unggah berkas tugas (FR-SIS-04). Body `{ fileName }`; balasan `{ uploadUrl, filePath }`. Browser mengirim berkas ke `uploadUrl` dengan PUT | 201, 400 nama tidak valid atau jenis berkas tidak diterima (NFR-16), 404 tugas kelas lain, 409 `graded`, 422 `text_only`, 503 `storage_unavailable` |
| POST | `/api/assignments/[id]/submit` | STUDENT | Kumpulkan jawaban teks dan/atau berkas (FR-SIS-04). Body `{ submissionText?, filePath? }` (`filePath` tidak dikirim: berkas lama tetap; null: berkas lama dihapus), divalidasi zod (`submitAssignmentSchema`). `isLate` diisi dari waktu server; kirim ulang menimpa selama belum dinilai (KT-05 a, KT-06 a) | 201 kiriman pertama, 200 kirim ulang, 400 jawaban kosong/berisi NUL, 404 tugas tidak ada, nonaktif, kelas lain, atau id bukan UUID, 409 `graded`, 422 `text_only` bila tugas Teks diberi berkas, 503 `storage_unavailable` |
| PATCH | `/api/assignments/[id]` | TEACHER | Ubah sebagian: `title`, `description`, `instructions`, `deadline`, `maxScore`, `submissionType`, `attachmentPath` (null: lampiran dihapus), `isActive`. Divalidasi zod (`updateAssignmentSchema`) (FR-GRU-03 d, FR-GRU-04 e) | 400 body kosong, tidak valid, atau deadline baru sudah lewat; 400 `below_given_score` (dengan `highestScore`) bila nilai maksimal di bawah nilai tertinggi yang sudah diberikan; 403 bukan pemilik, 404. Bila nilai maksimal berubah, `Grade.maxScore` dan `Grade.percentage` tugas itu dihitung ulang (KT-25) |
| DELETE | `/api/assignments/[id]` | TEACHER | Hapus tugas beserta lampirannya (FR-GRU-03 d) | 403 bukan pemilik, 404, 409 `has_submissions` bila sudah dikumpulkan siswa (KT-25), juga sebagai jaring pengaman bila basis data menolak hapus (KT-26) |
| GET | `/api/assignments/[id]/submissions` | TEACHER | Pengumpulan satu tugas per siswa: jawaban, waktu kirim, `isLate`, nilai, umpan balik; siswa kelas yang belum mengumpulkan (FR-GRU-08) | 403 bila bukan pemilik tugas, 404 bila tugas tidak ada atau id bukan UUID |
| PATCH | `/api/submissions/[id]/grade` | TEACHER | Beri atau ubah nilai dan umpan balik satu pengumpulan tugas. Body `{ score, feedback?, submittedAt? }`, divalidasi zod (`gradeSubmissionSchema`); `Submission` dan `Grade` ditulis dalam satu transaksi, `Grade.percentage` = nilai / `maxScore` x 100 (FR-GRU-08) | 400 nilai bukan bilangan bulat 0..`maxScore` atau umpan balik berisi NUL, 403 bukan pemilik, 404 pengumpulan tidak ada atau pengerjaan kuis, 409 `resubmitted` bila `submittedAt` tidak lagi sama karena siswa mengirim ulang |
| GET | `/api/quizzes` | TEACHER, STUDENT | Daftar kuis; untuk siswa tanpa `isCorrect` | |
| POST | `/api/quizzes` | TEACHER | Buat kuis + soal + opsi | Divalidasi zod (`src/lib/schemas/quiz.ts`), 201 bila tersimpan, 400 dengan nama field, 403 untuk mapel yang tidak diampu |
| POST | `/api/quizzes/[id]/start` | STUDENT | Mulai kuis atau lanjutkan pengerjaan; mencatat `startedAt`, mengirim soal tanpa kunci, batas waktu, jam server, dan jawaban yang sudah tersimpan | 409 bila sudah dikirim atau waktu habis (pengerjaan yang habis waktunya langsung dinilai dari jawaban tersimpan), 422 bila kuis tidak bisa dinilai, 404 untuk kuis kelas lain |
| PUT | `/api/quizzes/[id]/answers` | STUDENT | Simpan pilihan jawaban selama kuis dikerjakan (draf, tanpa nilai). Body `picks: [{ questionId, answerId, at }]`; per soal pilihan dengan `at` terbaru menang, jadi kiriman lama dari tab atau perangkat lain tidak menimpa pilihan baru. Respons berisi seluruh draf. Dinilai bila waktu habis tanpa dikirim (KT-20 a) | 409 `not_started`/`submitted`/`expired`, 422 kuis tidak bisa dinilai, 400 body tidak valid, 404 id kuis bukan UUID. Id soal atau opsi yang bukan milik kuis dibuang; `at` di masa depan dipotong ke jam server |
| POST | `/api/quizzes/[id]/submit` | STUDENT | Kirim jawaban, nilai otomatis, kembalikan hasil (FR-SIS-06, 07, FR-UMM-02) | 409 `not_started`/`submitted`/`expired`, 422 kuis tidak bisa dinilai, 400 body tidak valid |
| GET | `/api/quizzes/[id]` | TEACHER | Data kuis untuk form ubah: judul, deskripsi, batas waktu, status aktif, kelas, mapel, jumlah pengerjaan, soal aktif beserta kunci (FR-GRU-05) | 403 bila bukan pemilik, 404 bila kuis tidak ada atau id bukan UUID |
| PATCH | `/api/quizzes/[id]` | TEACHER | Ubah sebagian: `title`, `description`, `timeLimit`, `isActive`, `questions` (soal diganti seluruhnya). Divalidasi zod (`updateQuizSchema`) (FR-GRU-05 e) | 409 `locked` bila mengirim soal atau batas waktu berbeda setelah ada pengerjaan (KT-21 a), 400 body kosong atau tidak valid, 403 bukan pemilik, 404 |
| DELETE | `/api/quizzes/[id]` | TEACHER | Hapus kuis beserta soalnya (FR-GRU-05 e) | 409 `has_attempts` bila sudah ada pengerjaan, juga sebagai jaring pengaman bila basis data menolak hapus (KT-26), 403 bukan pemilik, 404 |
| GET | `/api/quizzes/[id]/results` | TEACHER | Hasil kuis per siswa: status, waktu kirim, jumlah benar, jumlah soal, nilai, ketuntasan; siswa kelas yang belum mengerjakan (FR-GRU-07) | 403 bila bukan pemilik kuis, 404 bila kuis tidak ada atau id bukan UUID |
| GET | `/api/grades` | TEACHER, STUDENT | Daftar nilai (dengan KKM mapel); lebih dulu menilai pengerjaan kuis yang waktunya habis tanpa dikirim | |
| GET | `/api/teacher/data` | TEACHER | Mapel dan kelas yang diampu | |
| GET | `/api/parent/children` | PARENT | Anak yang tertaut lewat `ParentStudent`: id, nama, kelas (FR-ORT-02, KT-23 a) | Daftar kosong bila belum ada anak |
| GET | `/api/parent/children/[studentId]/progress` | PARENT | Ringkasan: kelas, jumlah materi Terbit, kuis sudah/belum, ketuntasan tugas, jumlah dan rata-rata nilai (FR-ORT-02) | 403 bila anak tidak tertaut, id tidak ada, atau id tidak valid (UJ-63) |
| GET | `/api/parent/children/[studentId]/assignments` | PARENT | Tugas aktif di kelas anak dengan status, `isLate`, nilai, dan ketuntasan, tanpa isi jawaban (FR-ORT-03) | 403 seperti di atas |
| GET | `/api/parent/children/[studentId]/grades` | PARENT | Nilai anak, sama dengan GET `/api/grades` milik siswa itu, ditambah umpan balik tugas (FR-ORT-04) | 403 seperti di atas |
| GET | `/api/admin/classes` | ADMIN | Semua kelas, aktif dan nonaktif, dengan jumlah siswa, mapel, serta materi, tugas, dan kuis (FR-ADM-06) | 401, 403 bukan admin |
| POST | `/api/admin/classes` | ADMIN | Tambah kelas. Body `{ name, gradeLevel, academicYear }`, divalidasi zod (`createClassSchema`); kelas baru aktif | 400 tingkat selain 7, 8, 9 (UJ-17) atau tahun ajaran bukan dua tahun berurutan, 409 `duplicate` nama kelas yang sama di tahun ajaran yang sama |
| PATCH | `/api/admin/classes/[id]` | ADMIN | Ubah sebagian: `name`, `gradeLevel`, `academicYear`, `isActive` (menonaktifkan kelas) | 400, 404, 409 `duplicate` |
| DELETE | `/api/admin/classes/[id]` | ADMIN | Hapus kelas yang masih kosong (KT-26) | 409 `in_use` beserta jumlahnya bila kelas punya siswa, mapel, atau materi, tugas, dan kuis; 404 |
| GET | `/api/admin/subjects` | ADMIN | `{ subjects, classes, teachers }`: semua mapel (KKM, kelas, guru, jumlah materi, tugas, kuis, dan nilai) beserta pilihan kelas dan guru untuk form (FR-ADM-05) | 401, 403 bukan admin |
| POST | `/api/admin/subjects` | ADMIN | Tambah mapel. Body `{ name, description?, classId, teacherId?, kkm? }` (`createSubjectSchema`); KKM bawaan 75, guru boleh kosong; mapel baru aktif | 400 nama kosong (UJ-15), KKM di luar 0-100, kelas nonaktif atau tidak ada, guru nonaktif atau tidak ada; 409 `duplicate` nama yang sama di kelas yang sama |
| PATCH | `/api/admin/subjects/[id]` | ADMIN | Ubah sebagian: `name`, `description`, `classId`, `teacherId` (null melepas guru), `kkm`, `isActive` | 400, 404, 409 `duplicate`, 409 `class_locked` bila kelas diganti padahal mapel sudah punya materi, tugas, kuis, atau nilai |
| DELETE | `/api/admin/subjects/[id]` | ADMIN | Hapus mapel yang masih kosong (KT-26) | 409 `in_use` beserta jumlahnya bila mapel punya materi, tugas, kuis, atau nilai; 404 |
| GET | `/api/admin/users` | ADMIN | `{ users, classes }`: akun guru, siswa, dan orang tua (aktif dan nonaktif) dengan kelas siswa, anak setiap orang tua (`childIds`, id akun siswa) dan jumlah data per akun, beserta pilihan kelas; `?role=TEACHER`, `STUDENT`, atau `PARENT` membatasi ke satu role. Akun admin tidak pernah dikirim (FR-ADM-02, 03) | 400 role lain |
| POST | `/api/admin/users` | ADMIN | Tambah akun. Body `{ role, name, email, password, classId?, studentIds? }` (`createUserSchema`); `classId` wajib untuk siswa dan harus kelas aktif (KT-18 a); `studentIds` (id akun siswa, boleh kosong, paling banyak 50; hanya dibaca untuk role PARENT, role lain mengabaikannya seperti `classId` pada guru) langsung menghubungkan orang tua baru ke anaknya (FR-ADM-04, KT-29); email disimpan huruf kecil; kata sandi bebas asal tidak kosong (batas bcrypt 72 byte), disimpan sebagai hash bcrypt (KT-28) | 400 per field, 400 `student_not_found` bila id di `studentIds` bukan akun siswa, 409 `duplicate` bila email dipakai akun mana pun (UJ-06) |
| PATCH | `/api/admin/users/[id]` | ADMIN | Ubah sebagian: `name`, `email`, `password` (reset oleh admin; sesi lama akun itu berakhir), `isActive`, `classId` (siswa saja; mengganti kelas siswa), `linkStudentIds` dan `unlinkStudentIds` (orang tua saja; anak yang dihubungkan dan dilepas, berisi perubahan saja; melepas anak yang tidak terhubung tidak dianggap galat). Semua perubahan dalam satu transaksi | 400 (termasuk `student_not_found`, dan id yang sama di kedua daftar), 404 (juga untuk akun admin), 409 `duplicate`, 409 `already_linked` beserta `studentIds` bila anak sudah terhubung (UJ-12) |
| DELETE | `/api/admin/users/[id]` | ADMIN | Hapus akun yang belum punya data belajar (KT-26, KT-28) | 409 `in_use` beserta jumlahnya; 404 (juga untuk akun admin) |
| GET | `/api/admin/stats` | ADMIN | Angka ringkas Beranda admin (KT-15 b): `{ accounts: { TEACHER, STUDENT, PARENT }, classes, subjects }`, masing-masing `{ active, inactive }`. Akun admin tidak dihitung. Kelima angka dibaca dalam satu transaksi REPEATABLE READ, jadi berasal dari keadaan database yang sama | 401, 403 bukan admin |

#### 6.2.2 Endpoint yang Dibutuhkan [Usulan]

Tidak ada. `/api/materials/upload`, usulan terakhir di bagian ini, sudah dibuat di `feat/materi-video-dokumen` dan dipindah ke 6.2.1.

Endpoint orang tua wajib memverifikasi bahwa `studentId` terhubung ke orang tua yang login melalui `ParentStudent`.

#### 6.2.3 Antarmuka Basis Data

Aplikasi mengakses PostgreSQL hanya melalui Prisma Client (`src/lib/prisma.ts`, `@prisma/adapter-pg` di atas `pg.Pool`) dengan koneksi dari variabel `DATABASE_URL`.

### 6.3 Antarmuka Komunikasi

1. Protokol HTTP pada pengembangan lokal; HTTPS wajib pada lingkungan produksi (NFR-15).
2. Klien adalah browser modern (NFR-13) dengan JavaScript dan cookie aktif. Sesi NextAuth disimpan sebagai cookie berisi JWT.
3. Pertukaran data klien-server memakai JSON melalui `fetch`. Unggah berkas: server memberi alamat unggah bertanda tangan dari Supabase Storage, lalu browser mengirim berkas langsung ke alamat itu dengan PUT (`src/lib/storage.ts`, `src/lib/upload.ts`).
4. Koneksi aplikasi ke PostgreSQL melalui TCP (port 5432 di dalam jaringan server; 5433 pada host pengembangan).

---

## 7. Kebutuhan Nonfungsional

| ID | Kategori | Kebutuhan | Kriteria terukur | Sumber | Status |
|---|---|---|---|---|---|
| NFR-01 | Keamanan | Password disimpan sebagai hash bcrypt | Kolom `User.password` tidak pernah berisi teks asli; cost factor minimal 10 | Turunan | Selesai (`bcryptjs`, cost 12 untuk seed dan akun buatan admin, `src/lib/auth.ts`, `src/app/api/admin/users/route.ts`) |
| NFR-02 | Keamanan | Kontrol akses berbasis role diperiksa di server untuk setiap halaman dan endpoint | 100% route di Bagian 6.1 dan 6.2 memanggil pemeriksaan sesi dan role; uji UJ-37, UJ-39, UJ-46, UJ-59, UJ-63, dan UJ-73 s.d. UJ-77 lulus | Turunan (FR-UMM-03) | Selesai untuk halaman dan API yang ada (semua `page.tsx` memanggil `requireX()` dan semua route API memanggil `requireApiRole()`; UJ-37, UJ-39, UJ-46, UJ-59, UJ-63, UJ-73 s.d. UJ-77 lulus; B4, B5, B6, B7, B8, B9, dan B14 diperbaiki; `middleware.ts` belum ada, tetapi bukan kriteria) |
| NFR-03 | Keamanan | Sesi berbasis JWT dengan masa berlaku terbatas; perubahan status/role berlaku cepat | Masa sesi maksimal 8 jam [Asumsi] (KT-16); akun yang dinonaktifkan ditolak pada permintaan berikutnya (cek `isActive` ke DB pada callback `jwt` atau di `requireAuth`) | Turunan | Selesai (`fix/sesi-isactive`: sesi maksimal 8 jam sejak login, `isActive` dan role dicek ke DB di callback `jwt` setiap sesi dibaca, `src/lib/auth.ts`; sejak `feat/admin-akun` sesi juga berakhir bila admin mereset kata sandi akun itu) |
| NFR-04 | Keamanan | Rahasia disimpan di `.env` dan tidak masuk repositori | `.env*` ada di `.gitignore`; `NEXTAUTH_SECRET` minimal 32 karakter acak di produksi; tidak ada kredensial di kode | Turunan | Selesai. `.env*` ada di `.gitignore` dan `.env.example` tersedia tanpa rahasia. `elearning-portal.zip` yang berisi `.env` lama sudah dihapus dari `master`; isinya masih ada di riwayat git, tetapi tidak dipakai lagi. Diperiksa 17 Des 2026: token sesi situs live tidak bisa dibuka dengan kedua kunci lama, dan kunci yang dipakai sekarang 32 karakter atau lebih (B12). Kredensial DB di `docker-compose.yml` hanya untuk pengembangan |
| NFR-05 | Keamanan | Kunci jawaban tidak terekspos ke siswa; penilaian di server | Respons API untuk STUDENT tidak memuat `isCorrect`; skor dihitung hanya di server | Turunan (Bab 2.1.4) | Selesai (GET dan POST start tanpa `isCorrect`; nilai dihitung di server, `score` dari klien diabaikan) |
| NFR-06 | Keamanan | Validasi masukan di server | Semua POST/PATCH divalidasi skema zod; masukan tidak valid menghasilkan 400 dengan pesan, bukan 500 | Turunan | Selesai (semua endpoint yang menerima body divalidasi zod: POST materi; POST/PATCH kuis, simpan jawaban, kirim kuis; POST/PATCH tugas, kirim tugas, minta alamat unggah, nilai tugas; POST/PATCH kelas, mapel, dan akun admin; body bukan JSON dan teks berisi NUL dijawab 400) |
| NFR-07 | Kinerja | Waktu respons halaman dan API | Pada jaringan 10 Mbps dan 50 pengguna bersamaan: halaman tampil < 3 detik, API baca < 1 detik (p95) (KT-17) | Turunan | Selesai (16 Des 2026, build produksi lokal dengan 50 pengguna bersamaan: 180 pemuatan halaman, p95 1,48 detik, paling lama 2,74 detik; API baca p95 0,30 detik; situs live satu pengguna p95 1,09 detik; lihat [HASIL-UJI.md](HASIL-UJI.md) bagian 4) |
| NFR-08 | Kinerja | Waktu penilaian otomatis | Kirim kuis 50 soal sampai nilai tampil < 2 detik (p95) (KT-17) | Turunan (Bab 2.1.4 "ditampilkan langsung") | Selesai (30 pengiriman kuis 50 soal, sepuluh siswa bersamaan: p95 0,57 detik di build produksi lokal) |
| NFR-09 | Usability | Antarmuka responsif | Tanpa scroll horizontal pada lebar 360 px s.d. 1920 px; target sentuh minimal 44 x 44 px | Turunan | Selesai (halaman yang ada diuji tanpa scroll horizontal di 320, 360, 390, 768, 1024, 1280, dan 1440 px, termasuk halaman kelas, mapel, dan akun admin; kontrol minimal 44 px). 16 Des 2026: 24 halaman di 360 s.d. 1920 px tanpa scroll horizontal, semua target sentuh minimal 44 px (B30 diperbaiki) |
| NFR-10 | Usability | Dwibahasa menyeluruh | 100% teks antarmuka berasal dari kamus `id`/`en`; tidak ada teks hardcode | Bab 1.6 | Selesai untuk halaman yang ada (lihat FR-UMM-01) |
| NFR-11 | Pemeliharaan | Kode terstruktur dan terketik | `tsc --noEmit` dan `npm run lint` tanpa error; perubahan skema melalui `prisma migrate` | Turunan | Selesai (TypeScript strict; `tsc` dan `npm run lint` 0 error; perubahan skema lewat `prisma migrate` sejak `fix/nfr-tersisa`: migrasi awal `prisma/migrations/0_init`) |
| NFR-12 | Keandalan | Integritas data pengumpulan dan nilai | Penulisan `Submission` + `QuizAnswer` + `Grade` dalam satu transaksi; constraint unik mencegah duplikasi; tidak ada nilai yang hilang pada klik ganda | Turunan | Selesai (transaksi kirim kuis; lima kiriman bersamaan menghasilkan satu `Submission`, satu `Grade`) |
| NFR-13 | Kompatibilitas | Browser modern | Berfungsi pada versi terbaru Chrome, Firefox, dan Edge (KT-17) | Bab 3.2.2 butir 2.b.7 ("browser modern") | Selesai (79 skenario dijalankan di Chrome 154 dan Firefox 161; Edge diuji manual di Windows, semua langkah sesuai, HASIL-UJI.md bagian 6) |
| NFR-14 | Portabilitas | Dapat dijalankan di OS yang mendukung Node.js dan PostgreSQL | Aplikasi berjalan dengan `npm install`, `npm run db:deploy`, `npm run build`, `npm start`; DB dapat dijalankan via `docker-compose.yml`. Pengguna membukanya di Windows 10/11 dan Android (KT-17) | Bab 3.2.2 butir 2.b.1 ("sistem operasi yang mendukung proses pengembangan aplikasi"); Node.js: Turunan (Bagian 2.4) | Selesai (dijalankan dan dibuka di Linux; dibuka di Windows dan Android lewat uji manual, semua langkah sesuai, HASIL-UJI.md bagian 6) |
| NFR-15 | Keamanan | HTTPS di produksi | Seluruh akses produksi melalui HTTPS; `NEXTAUTH_URL` memakai `https://` | Turunan | Selesai (situs live di Vercel: HTTP dialihkan 308 ke HTTPS, HSTS aktif, alamat login memakai `https://`) |
| NFR-16 | Keamanan | Batas unggah berkas | Jenis yang diterima: PDF, DOC/DOCX, PPT/PPTX, JPG/PNG (KT-09, 16 Des 2026); ukuran paling besar 50 MB, yaitu batas paket gratis Supabase (11 Des 2026). Berlaku untuk jawaban tugas, lampiran tugas, dan materi; materi Dokumen hanya menerima PDF, DOC/DOCX, dan PPT/PPTX, materi Gambar hanya JPG/PNG. Jenis diperiksa di form dan di server dari akhiran nama berkas, bukan dari isinya. Berkas yang tersimpan sebelum aturan ini tetap bisa dibuka | Turunan | Selesai (`feat/unggah-berkas`, `feat/materi-video-dokumen`, `feat/batasi-jenis-berkas`) |
| NFR-17 | Lingkungan | Perangkat keras pengguna | Dapat dipakai pada komputer, laptop, atau perangkat dengan browser dan koneksi internet | Bab 3.2.2 butir 2.a | Selesai (aplikasi web) |
| NFR-18 | Usability | Pesan galat dapat dipahami | Setiap penolakan (validasi, akses, deadline) menampilkan pesan dalam bahasa aktif yang menyebut penyebabnya | Turunan | Selesai (`fix/nfr-tersisa`). Form menampilkan penyebab penolakan di isian terkait (400) atau sebagai pesan form: sesi berakhir, bukan pemilik data, data sudah dihapus, sudah dinilai, atau tenggat lewat. Halaman yang gagal memuat data membedakan sesi berakhir, tidak berhak, data tidak ada, server bermasalah, dan server tidak terjangkau. Halaman masuk membedakan kredensial salah dari server bermasalah. Semua pesan ada dalam bahasa Indonesia dan Inggris; pesan field dari API berbahasa Inggris dan diterjemahkan oleh form |

---

## 8. Rencana Pengujian Black Box

Metode: Black Box Testing (equivalence partitioning dan pengujian kasus negatif). Data uji memakai akun seed (`admin@school.com`, `teacher1@school.com`, `student1@school.com`, `parent1@school.com`, password `demo123`) (seed sudah memakai kelas VII-A, VIII-A, dan IX-A sejak `chore/seed-mts`). Semua skenario sudah dijalankan 16 Des 2026 di Chrome dan Firefox: 79 valid. UJ-50 semula valid sebagian dan menjadi valid penuh sejak `feat/batasi-jenis-berkas`. Tabel untuk Bab IV dengan kolom Hasil yang Didapat dan Kesimpulan ada di [HASIL-UJI.md](HASIL-UJI.md).

Jenis: P = positif, N = negatif.

| ID Uji | ID Kebutuhan | Jenis | Skenario | Input | Output yang Diharapkan |
|---|---|---|---|---|---|
| UJ-01 | FR-ADM-01 | P | Login admin dengan data benar | Role Admin, `admin@school.com`, `demo123` | Masuk ke `/dashboard/admin` |
| UJ-02 | FR-ADM-01 | N | Login admin dengan password salah | Role Admin, `admin@school.com`, `salah123` | Pesan galat login; tetap di halaman login |
| UJ-03 | FR-ADM-01 | N | Role yang dipilih tidak sesuai akun | Role Guru, `admin@school.com`, `demo123` | Pesan galat login; tidak masuk |
| UJ-04 | FR-ADM-01 | N | Field kosong | Email dan password kosong | Form tidak terkirim; pesan field wajib |
| UJ-05 | FR-ADM-02 | P | Tambah data guru | Nama "Guru IPA", email baru, password | Guru tersimpan, tampil di daftar, dapat login |
| UJ-06 | FR-ADM-02 | N | Tambah guru dengan email terdaftar | Email `teacher1@school.com` | Pesan "Email sudah terdaftar"; data tidak tersimpan |
| UJ-07 | FR-ADM-02 | P | Ubah nama dan nonaktifkan guru | Ubah nama, status nonaktif | Perubahan tersimpan; guru tidak dapat login |
| UJ-08 | FR-ADM-03 | P | Tambah siswa dan tempatkan di kelas | Nama, email baru, kelas VII-A | Siswa tersimpan; tampil di kelas VII-A; saat login hanya melihat konten VII-A |
| UJ-09 | FR-ADM-03 | N | Tambah siswa tanpa kelas | Kelas tidak dipilih | Pesan "Kelas wajib dipilih" (KT-18 a); data tidak tersimpan |
| UJ-10 | FR-ADM-03 | P | Pindah kelas siswa | Siswa VII-A dipindah ke VII-B | Siswa melihat materi/tugas VII-B, tidak lagi VII-A |
| UJ-11 | FR-ADM-04 | P | Tambah orang tua dan hubungkan ke siswa | Data orang tua baru, pilih `student1` | Tautan tersimpan; orang tua melihat `student1` setelah login |
| UJ-12 | FR-ADM-04 | N | Hubungkan pasangan yang sama dua kali | `parent1` - `student1` (sudah terhubung) | Pesan "Sudah terhubung"; tidak ada tautan ganda |
| UJ-13 | FR-ADM-04 | P | Putus hubungan orang tua-siswa | Hapus tautan `parent1` - `student1` | Orang tua tidak lagi melihat data `student1` |
| UJ-14 | FR-ADM-05 | P | Tambah mata pelajaran | Nama "IPA", kelas VII-A, guru `teacher1` | Mapel tersimpan; muncul di pilihan mapel `teacher1` |
| UJ-15 | FR-ADM-05 | N | Tambah mapel tanpa nama | Nama kosong | Pesan field wajib; tidak tersimpan |
| UJ-16 | FR-ADM-06 | P | Tambah kelas tingkat VIII | Nama "VIII-A", tingkat VIII, tahun 2026/2027 | Kelas tersimpan dengan `gradeLevel = 8` |
| UJ-17 | FR-ADM-06 | N | Tambah kelas dengan tingkat di luar VII-IX | Kirim `gradeLevel = 6` ke API | Ditolak 400; kelas tidak tersimpan |
| UJ-18 | FR-GRU-01 | P | Login guru dengan data benar | Role Guru, `teacher1@school.com`, `demo123` | Masuk ke `/dashboard/teacher` |
| UJ-19 | FR-GRU-01 | N | Login dengan email tidak terdaftar | `tidakada@school.com`, `demo123` | Pesan galat login |
| UJ-20 | FR-GRU-02 | P | Unggah materi PDF berstatus Terbit | Judul, mapel IPA VII-A, berkas PDF, status Terbit | Materi tersimpan; tampil di halaman materi siswa VII-A |
| UJ-21 | FR-GRU-02 | P | Tambah materi video | Judul, jenis Video, URL video | Siswa dapat memutar/membuka video |
| UJ-22 | FR-GRU-02 | N | Tambah materi tanpa judul | Judul kosong | Pesan field wajib; tidak tersimpan |
| UJ-23 | FR-GRU-02 | N | Materi untuk mapel yang tidak diampu | `subjectId` milik guru lain | Ditolak 403 |
| UJ-24 | FR-GRU-02 | P | Ubah dan hapus materi | Ubah judul; lalu hapus | Judul berubah; setelah dihapus tidak tampil di guru maupun siswa |
| UJ-25 | FR-GRU-02 | P | Materi Draf tidak tampil ke siswa | Materi status Draf | Tidak tampil di halaman materi siswa |
| UJ-26 | FR-GRU-03 | P | Buat tugas | Judul, deskripsi, mapel, kelas VII-A, deadline besok, jenis Teks | Tugas tampil di daftar guru dan siswa VII-A |
| UJ-27 | FR-GRU-03 | N | Buat tugas untuk kelas yang tidak diampu | `classId` kelas lain | Ditolak 403 |
| UJ-28 | FR-GRU-03 | N | Buat tugas tanpa judul | Judul kosong | Ditolak 400 dengan pesan |
| UJ-29 | FR-GRU-04 | N | Deadline di masa lalu | Deadline kemarin | Pesan "Deadline harus setelah waktu sekarang" |
| UJ-30 | FR-GRU-04 | P | Ubah deadline | Deadline dimundurkan 2 hari | Siswa melihat deadline baru dan sisa waktu baru |
| UJ-31 | FR-GRU-05 | P | Buat kuis pilihan ganda | 10 soal, masing-masing 4 opsi dan 1 kunci, kelas VII-A | Kuis tersimpan dengan 10 soal; tampil di siswa VII-A |
| UJ-32 | FR-GRU-05 | N | Simpan kuis tanpa soal | Kirim langsung ke POST `/api/quizzes` dengan `questions: []` (tombol di UI nonaktif bila belum ada soal) | Ditolak 400 dengan pesan "Minimal satu soal"; kuis tidak tersimpan |
| UJ-33 | FR-GRU-05 | N | Soal dengan kurang dari 2 opsi | 1 opsi saja | Ditolak dengan pesan |
| UJ-34 | FR-GRU-05 | P | Ubah dan hapus kuis yang belum dikerjakan | Ubah judul; hapus | Perubahan tersimpan; kuis terhapus dari daftar siswa |
| UJ-35 | FR-GRU-06 | N | Soal tanpa kunci jawaban | Kirim soal dengan semua `isCorrect = false` ke API | Ditolak 400 |
| UJ-36 | FR-GRU-06 | N | Soal dengan dua kunci | Kirim dua `isCorrect = true` ke API | Ditolak 400 |
| UJ-37 | FR-GRU-06 | P | Kunci tidak bocor ke siswa | Siswa memanggil GET `/api/quizzes` | Respons tidak mengandung `isCorrect` |
| UJ-38 | FR-GRU-07 | P | Lihat hasil kuis | Kuis dikerjakan 3 siswa | Tabel 3 siswa dengan jumlah benar, total soal, nilai, waktu; siswa lain berstatus "Belum mengerjakan" |
| UJ-39 | FR-GRU-07 | N | Lihat hasil kuis milik guru lain | `teacher2` membuka hasil kuis `teacher1` | Ditolak 403 |
| UJ-40 | FR-GRU-08 | P | Nilai tugas dan beri umpan balik | Nilai 85, umpan balik "Bagus, lengkapi kesimpulan" | Tersimpan; siswa dan orang tua melihat nilai 85 dan umpan balik |
| UJ-41 | FR-GRU-08 | N | Nilai melebihi nilai maksimum | Nilai 150 (maxScore 100) | Ditolak dengan pesan rentang nilai |
| UJ-42 | FR-GRU-08 | N | Nilai negatif | Nilai -5 | Ditolak dengan pesan rentang nilai |
| UJ-43 | FR-SIS-01 | P | Login siswa dengan data benar | Role Siswa, `student1@school.com`, `demo123` | Masuk ke `/dashboard/student` |
| UJ-44 | FR-SIS-01 | N | Login akun siswa nonaktif | Akun yang dinonaktifkan admin | Pesan galat login |
| UJ-45 | FR-SIS-02 | P | Lihat dan buka materi | Siswa VII-A membuka halaman materi | Hanya materi Terbit VII-A tampil; teks terbaca; PDF terbuka; video terputar |
| UJ-46 | FR-SIS-02 | N | Akses materi kelas lain | Siswa VII-A meminta materi VII-B lewat API | Materi VII-B tidak dikembalikan |
| UJ-47 | FR-SIS-03 | P | Lihat daftar tugas | Siswa VII-A membuka halaman tugas | Tugas VII-A tampil dengan deadline, sisa waktu, status |
| UJ-48 | FR-SIS-04 | P | Kumpulkan tugas sebelum deadline | Jawaban teks pada tugas jenis Teks | Tersimpan; status "Sudah dikumpulkan"; `isLate = false` |
| UJ-49 | FR-SIS-04 | N | Kumpulkan tugas kosong | Teks kosong dan tanpa berkas | Pesan "Jawaban wajib diisi"; tidak tersimpan |
| UJ-50 | FR-SIS-04 | N | Unggah berkas tidak diizinkan | Berkas `.exe` atau melebihi batas ukuran | Ditolak dengan pesan tipe/ukuran |
| UJ-51 | FR-SIS-04 | N | Kumpulkan setelah deadline | Jawaban pada tugas yang deadline-nya lewat | Sesuai KT-05. Default [Asumsi]: diterima, `isLate = true`, ditandai "Terlambat" di siswa, guru, orang tua |
| UJ-52 | FR-SIS-05 | P | Kerjakan kuis | Mulai kuis, pilih jawaban, navigasi soal | Soal tampil berurutan; pilihan tersimpan saat berpindah soal; satu pilihan per soal |
| UJ-53 | FR-SIS-05 | N | Mengerjakan ulang kuis yang sudah dikirim | Klik mulai pada kuis yang sudah dikerjakan | Sesuai KT-04. Default [Asumsi]: tombol mulai tidak tersedia; API mengembalikan 409 |
| UJ-54 | FR-SIS-06 | P | Kirim jawaban lengkap | Semua 10 soal dijawab | Jawaban per soal, `Submission`, `Grade` tersimpan |
| UJ-55 | FR-SIS-06 | N | Kirim kuis tanpa menjawab satu soal pun | Klik kirim tanpa pilihan, konfirmasi "Ya" | Muncul konfirmasi soal kosong; setelah dikonfirmasi nilai 0 tersimpan |
| UJ-56 | FR-SIS-06 | N | Klik kirim dua kali cepat | Dua permintaan submit bersamaan | Hanya satu `Submission` tersimpan |
| UJ-57 | FR-SIS-07 | P | Nilai tampil langsung | 8 jawaban benar dari 10 soal | Tampil "8 dari 10 benar, nilai 80" tepat setelah kirim |
| UJ-58 | FR-SIS-08 | P | Lihat rekap nilai | Siswa dengan nilai tugas dan kuis | Tampil semua nilai per mapel dan rata-rata yang benar |
| UJ-59 | FR-SIS-08 | N | Lihat nilai siswa lain | Siswa memanggil API nilai dengan id siswa lain | Hanya nilai milik sendiri yang dikembalikan / 403 |
| UJ-60 | FR-ORT-01 | P | Login orang tua | Role Orang Tua, `parent1@school.com`, `demo123` | Masuk ke `/dashboard/parent` (bukan 404) |
| UJ-61 | FR-ORT-01 | N | Login orang tua dengan password salah | `parent1@school.com`, `salah` | Pesan galat login |
| UJ-62 | FR-ORT-02 | P | Lihat perkembangan anak | `parent1` memilih `student1` | Tampil kelas, ringkasan kuis, rata-rata nilai `student1` |
| UJ-63 | FR-ORT-02 | N | Akses data siswa yang bukan anaknya | `parent1` membuka URL/API dengan id `student2` | Ditolak 403 |
| UJ-64 | FR-ORT-02 | P | Orang tua tanpa anak terhubung | Akun orang tua tanpa tautan | Pesan "Belum ada anak terhubung, hubungi admin" |
| UJ-65 | FR-ORT-03 | P | Pantau ketuntasan tugas | `student1` mengumpulkan 3 dari 4 tugas | Tampil ketuntasan 75%; 1 tugas berstatus belum dikumpulkan |
| UJ-66 | FR-ORT-04 | P | Lihat nilai anak | `student1` memiliki nilai tugas dan kuis | Nilai dan umpan balik sama dengan yang dilihat `student1` |
| UJ-67 | FR-UMM-01 | P | Ganti bahasa | Klik switcher ID ke EN di setiap halaman | Seluruh label berganti bahasa |
| UJ-68 | FR-UMM-01 | P | Bahasa tersimpan | Pilih EN, reload halaman | Bahasa tetap EN |
| UJ-69 | FR-UMM-02 | P | Nilai sempurna | 10 benar dari 10 | Nilai 100 |
| UJ-70 | FR-UMM-02 | P | Nilai pecahan | 7 benar dari 9 | `Submission.score` dan `Grade.score` tersimpan 78 (pembulatan, KT-03); `Grade.percentage` 77.78; nilai yang tampil di siswa, guru, dan orang tua 77,78 |
| UJ-71 | FR-UMM-02 | N | Manipulasi nilai dari klien | Payload submit ditambah `score: 100` | Nilai dihitung server; field `score` diabaikan |
| UJ-72 | FR-UMM-02 | N | Opsi jawaban dari soal lain | `answerId` milik soal berbeda | Dianggap tidak dijawab (salah) |
| UJ-73 | FR-UMM-03 | N | Siswa membuka halaman admin | Login siswa, buka `/dashboard/admin` | Dialihkan ke `/dashboard/student` |
| UJ-74 | FR-UMM-03 | N | Akses halaman tanpa login | Buka `/teacher/materials` tanpa sesi | Dialihkan ke `/auth/login` |
| UJ-75 | FR-UMM-03 | N | Siswa memanggil API guru | Siswa POST `/api/quizzes` | 403 (atau 401); kuis tidak tersimpan |
| UJ-76 | FR-UMM-03 | N | Panggil API tanpa login | GET `/api/materials` tanpa sesi | 401, bukan 500 |
| UJ-77 | FR-UMM-03 | N | Orang tua memanggil API siswa | Orang tua GET `/api/assignments` | 403 |
| UJ-78 | FR-UMM-04 | P | Logout | Klik Logout dari dashboard mana pun | Kembali ke `/auth/login`; membuka halaman terproteksi mengarah ke login |
| UJ-79 | FR-UMM-04 | N | Tombol Back setelah logout | Logout lalu tekan Back | Data terproteksi tidak dapat dimuat ulang; dialihkan ke login |

Catatan hasil per branch selama pengerjaan (riwayat, bukan untuk Bab IV; hasil akhirnya di HASIL-UJI.md):

- **Diperkirakan lulus**: UJ-01 s.d. UJ-04, UJ-18, UJ-19, UJ-25 (filter `status: 'PUBLISHED'` di `src/app/api/student/materials/route.ts`; seed memuat materi Draf), UJ-26, UJ-37, UJ-43, UJ-46 (filter kelas siswa, `src/app/api/student/materials/route.ts:17-22`), UJ-47, UJ-59 (`/api/grades` hanya memakai profil siswa dari sesi), UJ-61, UJ-68 (bahasa disimpan di `localStorage`, `src/contexts/LanguageContext.tsx:29-38`), UJ-77 (GET `/api/assignments` oleh PARENT dibalas 403, `src/app/api/assignments/route.ts:10`).
- **UJ-78 lulus** (diuji di branch `feat/redesign-ui`): Keluar mengarah ke `/auth/login` dan halaman terproteksi setelahnya dialihkan ke login. UJ-79 lulus (diuji 14 Des 2026 di Chrome: Back setelah logout kembali ke `/auth/login`, sesi kosong, halaman lama tidak dimuat). **UJ-73 dan UJ-74 lulus** setelah B5 dan B6 diperbaiki. **UJ-67 dan UJ-68 lulus** (ganti bahasa di setiap halaman, pilihan tersimpan).
- **Lulus setelah `fix/api-foundation`**: UJ-22 (judul materi kosong ditolak 400), UJ-23 (mapel guru lain ditolak 403), UJ-75 (siswa POST `/api/quizzes` dibalas 403), UJ-76 (GET `/api/materials` tanpa sesi dibalas 401, bukan 500).
- **Lulus setelah `fix/sesi-isactive`**: UJ-44 (akun siswa yang dinonaktifkan ditolak saat login, dan sesi lamanya langsung ditolak; awalnya dinonaktifkan lewat basis data, diuji ulang lewat halaman akun admin di `feat/admin-akun`).
- **Lulus setelah `feat/validasi-kuis-server`**: UJ-31 (kuis valid tersimpan 201), UJ-33, UJ-35, UJ-36 (ditolak 400 dengan pesan field). UJ-32 lulus sebagian: ditolak 400 dan tidak tersimpan, tetapi pesan API berbahasa Inggris ("A quiz needs at least one question"), bukan "Minimal satu soal".
- **Lulus setelah `feat/penilaian-otomatis-kuis`**: UJ-52 s.d. UJ-57 dan UJ-69 s.d. UJ-72, diuji lewat API dan browser. UJ-53: kuis yang sudah dikirim pindah ke kelompok Sudah dikerjakan tanpa tombol mulai; API mulai dan kirim membalas 409. UJ-55: konfirmasi menyebut jumlah dan nomor soal kosong; tanpa jawaban tersimpan nilai 0. UJ-56: lima kiriman bersamaan, satu tersimpan. UJ-70: 7 dari 9 tersimpan 78, tampil 77,78. UJ-71: `score: 100` dari klien diabaikan. UJ-72: opsi soal lain dihitung tidak dijawab.
- **Lulus setelah `feat/hasil-kuis-guru`**: UJ-38 (kuis dikerjakan 3 siswa: tabel berisi jumlah benar, total soal, nilai, dan waktu kirim; siswa keempat berstatus Belum mengerjakan, lalu Sedang mengerjakan setelah memulai) dan UJ-39 (`teacher2` membuka hasil kuis `teacher1`: API 403, halaman tidak ditemukan).
- **Lulus setelah `feat/kelola-kuis`**: UJ-34 (judul diubah dan tersimpan; kuis yang belum dikerjakan dihapus, hilang dari daftar siswa kelas VIII-A, dan memulainya dijawab 404). Ditambah: kuis yang sudah dimulai siswa menolak perubahan soal dan batas waktu serta penghapusan (409), guru lain 403.
- **Lulus setelah `fix/validasi-tugas`**: UJ-27 (mapel guru lain ditolak 403; `classId` kelas lain di body diabaikan sehingga tugas tidak pernah masuk kelas yang tidak diampu), UJ-28 (judul kosong 400 "Title is required"; form menampilkan "Isi judul tugas."), UJ-29 (deadline kemarin 400; form menampilkan "Tenggat harus setelah waktu sekarang."). UJ-26 diuji ulang dan lulus.
- **Lulus setelah `feat/pengumpulan-tugas-teks`**: UJ-47 (daftar tugas VII-A dengan deadline, sisa waktu, dan status termasuk Terlambat dan nilai), UJ-48 (jawaban teks tersimpan 201, `isLate = false`, tugas pindah ke Sudah dikumpulkan), UJ-49 (teks kosong 400; form menampilkan "Jawaban wajib diisi." dan tidak ada baris tersimpan), UJ-51 (KT-05 a: diterima 201, `isLate = true`, label Terlambat di siswa dan jumlah terlambat di dialog guru; tampilan orang tua dibuat di `feat/orang-tua-tugas-nilai`).
- **Lulus setelah `feat/penilaian-tugas`**: UJ-41 (nilai 150 untuk `maxScore` 100 ditolak 400; form menampilkan "Nilai harus bilangan bulat 0 sampai 100."), UJ-42 (nilai -5 ditolak dengan pesan yang sama), UJ-58 (rekap siswa berisi nilai tugas IPA 80 dan kuis Matematika 30 per mapel, rata-rata 55). UJ-40: nilai 85 dan umpan balik "Bagus, lengkapi kesimpulan" tersimpan dan tampil di halaman tugas serta rekap siswa (tampilan orang tua dibuat di `feat/orang-tua-tugas-nilai`).
- **Setelah `feat/unggah-berkas`**: UJ-50 lulus sebagian: berkas di atas 50 MB ditolak dengan pesan ukuran, sedangkan `.exe` diterima karena jenis berkas waktu itu belum dibatasi (KT-09).
- **Setelah `feat/batasi-jenis-berkas`**: UJ-50 lulus penuh: `.exe` ditolak di form dan di API (400), berkas di atas 50 MB ditolak dengan pesan ukuran.
- **Lulus setelah `feat/kelola-tugas`**: UJ-30 (deadline dimundurkan 2 hari; GET `/api/assignments` sebagai siswa langsung berisi deadline baru).
- **Lulus setelah `feat/api-orang-tua`** (lewat API; halamannya di langkah 16 dan 17): UJ-63 (`parent1` membuka data `student2` lewat ketiga endpoint per anak: 403), UJ-65 (3 dari 4 tugas dikumpulkan: `completion` 75, satu tugas berstatus belum dikumpulkan), UJ-66 (nilai sama dengan GET `/api/grades` milik `student1`, umpan balik tugas ikut), UJ-77 (orang tua tetap 403 di `/api/assignments`, `/api/grades`, `/api/quizzes`, `/api/student/materials`). Untuk UJ-64, GET `/api/parent/children` mengembalikan daftar kosong.
- **Lulus setelah `feat/orang-tua-tugas-nilai`** (di browser): UJ-65 (halaman tugas anak menampilkan ketuntasan dari API yang sama, mis. 1 dari 3 = 33,33% untuk `student1`; tugas yang belum dikumpulkan dan lewat tenggat ditandai merah di kelompok paling atas, `parent4`), UJ-66 (nilai, rata-rata, dan umpan balik guru di halaman nilai anak sama dengan rekap nilai `student1`). Label status per tugas di halaman orang tua sama persis dengan halaman tugas siswa untuk `student3` (terlambat) dan `student4` (lewat tenggat). UJ-63 dan UJ-64 diulang di halaman tugas dan nilai anak dan lulus. UJ-40 kini lulus penuh (nilai dan umpan balik guru tampil di halaman Nilai anak), dan label Terlambat UJ-51 tampil di halaman Tugas anak.
- **Lulus setelah `feat/admin-kelas`** (API dan browser): UJ-16 (kelas VIII-B tingkat VIII tahun 2026/2027 tersimpan dengan `gradeLevel = 8`; nama VIII-A sudah dipakai data demo sehingga diuji dengan VIII-B), UJ-17 (`gradeLevel = 6` ditolak 400, kelas tidak tersimpan).
- **Lulus setelah `feat/admin-mapel`** (API dan browser): UJ-14 (mapel tersimpan di VII-A dengan guru `teacher1` dan langsung muncul di GET `/api/teacher/data` milik `teacher1`; IPA sudah ada di VII-A pada data demo sehingga diuji dengan Prakarya, sedangkan IPA ditolak 409 sebagai nama kembar), UJ-15 (nama kosong atau berisi spasi saja ditolak 400 "Subject name is required" dan tidak tersimpan; form menampilkan "Isi nama mata pelajaran.").
- **Lulus setelah `feat/dashboard-orang-tua`** (di browser): UJ-60 (`parent1` masuk ke dashboard berisi daftar anak), UJ-62 (`parent1` memilih `student1`: tampil kelas VII-A, 0 dari 2 kuis, rata-rata 85, sama dengan dasbor `student1` sendiri), UJ-63 (id `student2` di URL: pesan "Siswa ini tidak terhubung ke akun Anda." tanpa data, API 403), UJ-64 (akun orang tua sementara tanpa tautan: "Belum ada anak terhubung, hubungi admin."; akun dihapus lagi setelah uji).
- **Lulus setelah `feat/admin-akun`** (API dan browser): UJ-05 (akun "Guru IPA" tersimpan, tampil di tab Guru, dan langsung bisa login, juga bila email diketik dengan huruf besar), UJ-06 (`teacher1@school.com`, juga `TEACHER1@School.com`, ditolak 409 dan tidak tersimpan; form menampilkan "Email teacher1@school.com sudah terdaftar. Pakai email lain."), UJ-07 (nama diubah dan akun dinonaktifkan: login ditolak dan sesi yang sedang terbuka langsung berakhir), UJ-08 (siswa baru di VII-A hanya melihat materi dan tugas VII-A), UJ-09 (tanpa kelas: "Kelas wajib dipilih.", tidak tersimpan), UJ-10 (dipindah dari VII-A ke VIII-A karena data demo tidak punya VII-B; sesi yang sama langsung hanya melihat materi VIII-A), UJ-44 (diuji ulang lewat halaman akun).
- **Lulus setelah `feat/admin-tautan-orang-tua`** (API dan browser): UJ-11 (orang tua baru dengan `student1` tersimpan beserta tautannya, langsung bisa login, dan hanya melihat `student1`; data `student2` ditolak 403), UJ-12 (di form `parent1`, `student1` tampil "(sudah terhubung)" dan tidak bisa dipilih; bila pasangan itu tetap dikirim, misalnya karena admin lain menghubungkannya lebih dulu, form menampilkan "Sudah terhubung: nama". API menjawab 409 kode `already_linked` dan tetap satu baris), UJ-13 (tautan `parent1` - `student1` dilepas: sesi `parent1` yang sedang terbuka langsung tidak melihat `student1` dan ketiga endpoint anak dijawab 403; dihubungkan lagi setelah uji). Uji ujung ke ujung: admin membuat siswa dan orang tua, menghubungkan keduanya, lalu orang tua login dan melihat anaknya di VII-A.
- **Lulus setelah `feat/materi-edit-hapus`** (API dan browser): UJ-24 (judul materi Terbit di VII-A diubah oleh `teacher1` dan langsung tampil dengan judul baru di halaman `student1`; setelah dihapus, materi hilang dari daftar guru dan siswa dan barisnya tidak ada lagi di database). Ditambah: guru lain, siswa, orang tua, dan admin ditolak 403; materi yang dijadikan Draf langsung hilang dari halaman siswa.
- **Lulus setelah `feat/materi-video-dokumen`** (API dan browser): UJ-20 (`teacher1` mengunggah PDF lewat form materi IPA VII-A berstatus Terbit; materi tersimpan berjenis Dokumen dan tampil di halaman `student1`), UJ-21 (materi Video dengan tautan YouTube: `student1` memutarnya di dialog materi; tautan video lain dibuka lewat tombol Buka video), UJ-45 (halaman `student1` hanya berisi materi Terbit kelasnya; teks terbaca, tombol Buka dokumen membuka PDF (200, `application/pdf`), video YouTube terputar di dialog, dan gambar tampil langsung). Ditambah: jenis dan berkas yang tidak cocok ditolak 400, berkas dari folder guru lain ditolak, dan berkas lama terhapus dari penyimpanan saat diganti atau materinya dihapus.

---

## 9. Matriks Keterlacakan

| ID Kebutuhan | Bagian Skripsi | File / Route Kode | ID Uji |
|---|---|---|---|
| FR-ADM-01 | 3.2.2 (1.a.1), 3.2.2 (3), 1.6 | `src/lib/auth.ts`, `src/app/auth/login/page.tsx`, `/dashboard/admin` | UJ-01, 02, 03, 04 |
| FR-ADM-02 | 3.2.2 (1.a.2), 1.6 | `/admin/users`, `/api/admin/users`, `/api/admin/users/[id]`; tabel `User`, `TeacherProfile` | UJ-05, 06, 07 |
| FR-ADM-03 | 3.2.2 (1.a.3), 1.6 (Turunan untuk penempatan kelas) | `/admin/users?peran=siswa`, `/api/admin/users`, `/api/admin/users/[id]` (PATCH `classId`); tabel `StudentProfile`, `_ClassToStudentProfile` | UJ-08, 09, 10 |
| FR-ADM-04 | 3.2.2 (1.a.4, 1.d.4), 1.4 (c), 1.6 (Turunan untuk penghubungan) | `/admin/users?peran=orangtua` (akun orang tua dan anak yang terhubung); `/api/admin/users` (`studentIds`), `/api/admin/users/[id]` (`linkStudentIds`, `unlinkStudentIds`); tabel `ParentProfile`, `ParentStudent` | UJ-11, 12, 13 |
| FR-ADM-05 | 3.2.2 (1.a.5), 1.6 (Turunan untuk guru pengampu) | `/admin/subjects`, `/api/admin/subjects`, `/api/admin/subjects/[id]`; tabel `Subject` | UJ-14, 15 |
| FR-ADM-06 | 3.2.2 (1.a.6), 1.6 | `/admin/classes`, `/api/admin/classes`, `/api/admin/classes/[id]`, pilihan kelas siswa di `/admin/users`; tabel `Class` | UJ-16, 17 |
| FR-GRU-01 | 3.2.2 (1.b.1), 1.6 | `src/lib/auth.ts`, `/dashboard/teacher` | UJ-18, 19 |
| FR-GRU-02 | 3.2.2 (1.b.2), 1.1, 1.6 | `/teacher/materials`, `/api/materials`, `/api/materials/[id]`, `/api/materials/upload` | UJ-20, 21, 22, 23, 24, 25 |
| FR-GRU-03 | 3.2.2 (1.b.3), 1.2, 1.6 | `/teacher/assignments`, `/teacher/assignments/[id]`, `/api/assignments`, `/api/assignments/[id]` | UJ-26, 27, 28 |
| FR-GRU-04 | 3.2.2 (1.b.4), 1.6 | `/teacher/assignments`, `/api/assignments`, `/api/assignments/[id]`; `Assignment.deadline` | UJ-29, 30 |
| FR-GRU-05 | 3.2.2 (1.b.5), 1.6, 2.1.4 | `/teacher/quizzes`, `/teacher/quizzes/[id]`, `/api/quizzes`, `/api/quizzes/[id]` | UJ-31, 32, 33, 34 |
| FR-GRU-06 | 3.2.2 (1.b.6), 2.1.4, 3.3 | `/teacher/quizzes`, `/api/quizzes`; `Answer.isCorrect` | UJ-35, 36, 37 |
| FR-GRU-07 | 3.2.2 (1.b.7), 1.2, 1.6 | `/teacher/quizzes/[id]`, `/api/quizzes/[id]/results`; `/teacher/grades` | UJ-38, 39 |
| FR-GRU-08 | 3.2.2 (1.b.8), 1.2, 1.6, 2.1.4, 3.3 | `/teacher/assignments/[id]`, `/api/assignments/[id]/submissions`, `/api/submissions/[id]/grade` | UJ-40, 41, 42 |
| FR-SIS-01 | 3.2.2 (1.c.1), 1.6 | `src/lib/auth.ts`, `/dashboard/student` | UJ-43, 44 |
| FR-SIS-02 | 3.2.2 (1.c.2), 1.1, 1.6 | `/student/materials`, `/api/student/materials` | UJ-45, 46 |
| FR-SIS-03 | 3.2.2 (1.c.3), 1.6 | `/student/assignments`, `/api/assignments` | UJ-47 |
| FR-SIS-04 | 3.2.2 (1.c.4), 1.4 (a), 1.6 | `/student/assignments`, `/api/assignments/[id]/submit`, `/api/assignments/[id]/upload` | UJ-48, 49, 50, 51 |
| FR-SIS-05 | 3.2.2 (1.c.5), 1.1, 1.6 | `/student/quizzes`, `/api/quizzes`, `/api/quizzes/[id]/start` | UJ-52, 53 |
| FR-SIS-06 | 3.2.2 (1.c.6), 2.1.4, 3.3 | `/student/quizzes`, `/api/quizzes/[id]/submit`, tabel `QuizAnswer` | UJ-54, 55, 56 |
| FR-SIS-07 | 3.2.2 (1.c.7), 2.1.4, 3.3 | `/student/quizzes`, `/api/quizzes/[id]/submit` | UJ-57 |
| FR-SIS-08 | 3.2.2 (1.c.8), 1.2, 1.6 | `/student/grades`, `/api/grades` | UJ-58, 59 |
| FR-ORT-01 | 3.2.2 (1.d.1), 1.6 | `src/lib/auth.ts`, `src/app/page.tsx`, `src/app/dashboard/parent/*` | UJ-60, 61 |
| FR-ORT-02 | 3.2.2 (1.d.2), 1.2, 1.4 (c), 1.6 | `/api/parent/children`, `/api/parent/children/[studentId]/progress`, `src/app/dashboard/parent/*` | UJ-62, 63, 64 |
| FR-ORT-03 | 3.2.2 (1.d.3), 1.2, 1.6 | `/api/parent/children/[studentId]/assignments`, `src/app/parent/assignments/*` | UJ-65 |
| FR-ORT-04 | 3.2.2 (1.d.4), 1.4 (c), 1.6 | `/api/parent/children/[studentId]/grades`, `src/app/parent/grades/*` | UJ-66 |
| FR-UMM-01 | 1.6 | `src/contexts/LanguageContext.tsx`, `src/components/language-toggle.tsx`, `src/lib/dictionaries/` | UJ-67, 68 |
| FR-UMM-02 | 1.4 (b), 1.6, 2.1.4, 3.3 | `src/lib/grading.ts`, `/api/quizzes/[id]/submit`; tabel `Submission`, `Grade`, `QuizAnswer` | UJ-57, 69, 70, 71, 72 |
| FR-UMM-03 | Turunan (1.6, 3.2.2 butir 1 dan 3) | `src/lib/auth-utils.ts` (halaman), `src/lib/api-guard.ts` (API), `src/lib/ownership.ts` (kepemilikan mapel), semua `page.tsx` dan `route.ts`, [Usulan] `middleware.ts` | UJ-37, 39, 46, 59, 63, 73, 74, 75, 76, 77 |
| FR-UMM-04 | Turunan | `src/components/app-shell.tsx` (tombol Keluar di sidebar dan menu akun) | UJ-78, 79 |

Keterlacakan NFR ke uji: NFR-01 (diperiksa langsung di tabel `User`), NFR-02 (UJ-37, UJ-39, UJ-46, UJ-59, UJ-63, UJ-73 s.d. UJ-77), NFR-05 (UJ-37, UJ-71), NFR-06 (UJ-28, UJ-32, UJ-35), NFR-10 (UJ-67, UJ-68), NFR-12 (UJ-56), NFR-16 (UJ-50).

---

## Lampiran A. Daftar Keputusan Terbuka

| ID | Topik | Kondisi | Opsi | Rekomendasi sementara |
|---|---|---|---|---|
| KT-01 | Tipe soal TRUE_FALSE dan SHORT_ANSWER | Skripsi hanya membahas pilihan ganda satu kunci. Enum `QuestionType` memuat tiga tipe | a) Hapus TRUE_FALSE dan SHORT_ANSWER. b) Pertahankan TRUE_FALSE sebagai pilihan ganda 2 opsi (dinilai algoritma yang sama) dan tambahkan penjelasan ke skripsi. c) Pertahankan SHORT_ANSWER dengan penilaian manual dan tambahkan penjelasan ke skripsi | a) Paling aman terhadap skripsi **Diputuskan 9 Des 2026: a)** |
| KT-02 | Skala `maxScore` kuis dan bobot soal | Rumus menghasilkan 0-100 tanpa bobot. Seed lama `maxScore = 50` (sudah diganti 100); `Question.score = 10` | a) `maxScore` tetap 100, `Question.score` diabaikan/dihapus. b) Pakai bobot dan ubah rumus di skripsi | a) **Diputuskan 9 Des 2026: a)** |
| KT-03 | Pembulatan nilai dan nilai yang ditampilkan | `Submission.score` bertipe Int; rumus dapat menghasilkan pecahan | a) Bulatkan ke bilangan bulat terdekat. b) Ubah ke Float/Decimal 2 desimal | a) untuk `Submission.score` dan `Grade.score`; `Grade.percentage` menyimpan `nilai_akhir` 2 desimal (dihitung sebelum pembulatan) dan menjadi nilai yang ditampilkan ke siswa, guru, dan orang tua serta dasar rata-rata (Bagian 4.5) **Diputuskan 9 Des 2026: a)** **16 Des 2026**: rata-rata nilai di halaman siswa dan orang tua juga dua desimal |
| KT-04 | Pengerjaan ulang kuis | Skripsi tidak mengatur | a) Satu kali. b) Boleh ulang, nilai tertinggi. c) Boleh ulang, nilai terakhir. d) Diatur guru per kuis | a) **Diputuskan 9 Des 2026: a)** |
| KT-05 | Pengumpulan tugas setelah deadline | Skripsi tidak mengatur. Skema memiliki `Submission.isLate` | a) Diterima dan ditandai terlambat. b) Ditolak. c) Diatur guru per tugas. d) Diterima dengan pengurangan nilai | a) **Diputuskan 10 Des 2026: a)** |
| KT-06 | Pengumpulan ulang tugas | Skripsi tidak mengatur | a) Boleh menimpa sebelum dinilai. b) Hanya satu kali | a) **Diputuskan 10 Des 2026: a)** |
| KT-07 | Tingkat kelas dan relasi siswa-kelas | Skripsi: VII/VIII/IX. Kode: 1-6, relasi M:N | a) Validasi `gradeLevel` ∈ {7, 8, 9}. b) Enum `GradeLevel`. Untuk relasi: pertahankan M:N atau ubah ke N:1 | a) dan pertahankan M:N dengan aturan satu kelas aktif per siswa **Diputuskan 9 Des 2026: a)** |
| KT-08 | Model mata pelajaran | `Subject` terikat ke satu kelas, sehingga IPA di tiga tingkat menjadi tiga record | a) Pertahankan (mapel = mapel per kelas). b) Pisah master `Subject` dan tabel pengampu `ClassSubject` | a) untuk menghemat perubahan; jelaskan di kamus data **Diputuskan 9 Des 2026: a)** |
| KT-09 | Penyimpanan berkas dan batas unggah | Tidak ada mekanisme unggah | a) Folder lokal server (`public/uploads`). b) Layanan penyimpanan objek. c) Video hanya via tautan | a) untuk dokumen, c) untuk video. **Diputuskan 11 Des 2026: b)** Supabase Storage, satu bucket publik `berkas` (folder `tugas/` dan `materi/`), tanpa batas jenis dan ukuran dari portal untuk saat ini. **14 Des 2026: c) untuk video**: video materi hanya lewat tautan (YouTube diputar di halaman, tautan lain dibuka di tab baru); dokumen materi hanya lewat unggah berkas; gambar materi diunggah dan tampil langsung. Dikerjakan di `feat/materi-video-dokumen`. **16 Des 2026: jenis berkas dibatasi** ke PDF, DOC/DOCX, PPT/PPTX, dan JPG/PNG (NFR-16). Dikerjakan di `feat/batasi-jenis-berkas` |
| KT-10 | Tipe materi IMAGE dan "refleksi materi" | Tidak disebut skripsi | a) Hapus. b) Pertahankan dan sebut di skripsi | a) untuk refleksi materi; IMAGE boleh dipertahankan sebagai dokumen **Diputuskan 9 Des 2026: a)** Diterapkan di `chore/seed-mts`: kolom `Submission.materialId` dihapus |
| KT-11 | Bahasa default | Dulu kode default `en`; sekolah berbahasa Indonesia | a) Default `id`. b) Default `en` | a) **Diputuskan 16 Des 2026**: default `id`, sesuai DESIGN.md. Diterapkan sejak `feat/redesign-ui` |
| KT-12 | Atribut profil (NIP, NIS/NISN, telepon) | Profil hanya `userId` | a) Tambah atribut. b) Biarkan | b) **Diputuskan 14 Des 2026: b)** ERD skripsi tidak memuat NIP, NIS/NISN, atau telepon; skema tidak diubah |
| KT-13 | KKM (`passingScore`) dan nilai huruf (`gradeLetter`) | Tidak dibahas skripsi; seed lama mengisi ambang A/B/C/D tanpa sumber (seed baru tidak mengisi `gradeLetter`) | a) Hapus dari tampilan. b) Pakai ketentuan resmi sekolah (perlu data dari sekolah) | a), kecuali sekolah memberikan ketentuan **Diputuskan 9 Des 2026: b) dengan angka sementara**: KKM disimpan per mapel (`Subject.kkm`), semua mapel 75 [Asumsi] karena tidak ada angka nasional (KKM/KKTP ditetapkan sekolah) dan sekolah belum memberi angka resmi. Isian KKM per kuis dihapus dari form. Nilai huruf tidak dipakai. Label Tuntas/Belum tuntas ditampilkan bersama nilai kuis (FR-SIS-07). Sejak `feat/admin-mapel` admin mengubah KKM per mapel di halaman Mata pelajaran (KT-27) |
| KT-14 | Sumber kebenaran nilai | Nilai tersimpan di `Submission.score` dan `Grade` | a) `Grade` untuk rekap, `Submission` untuk detail. b) Hapus `Grade`, rekap dari `Submission` | a) **Diputuskan 9 Des 2026: a)** |
| KT-15 | Halaman `/admin/analytics` | Tautan sudah dihapus di `feat/redesign-ui`; halamannya tidak ada di skripsi | a) Hapus tautan. b) Ganti dengan angka ringkas di dashboard admin | b) **Diputuskan 14 Des 2026: b)** Diterapkan di `feat/admin-statistik`: Beranda admin menampilkan jumlah akun guru, siswa, dan orang tua, jumlah kelas, dan jumlah mapel dari database (GET `/api/admin/stats`); halaman analitik tidak dibuat |
| KT-16 | Masa berlaku sesi (NFR-03) | Skripsi tidak mengatur. Kode: JWT 30 hari tanpa cek ulang status akun | a) Maksimal 8 jam dan cek `isActive` setiap permintaan. b) Pertahankan 30 hari, cek `isActive` saja | a) **Diputuskan 9 Des 2026: a)** |
| KT-17 | Target kinerja dan kompatibilitas (NFR-07, NFR-08, NFR-13, NFR-14) | Skripsi hanya menyebut "browser modern" dan "sistem operasi yang mendukung proses pengembangan aplikasi" tanpa angka | a) Pakai target di Bagian 7 (halaman < 3 detik, API < 1 detik, penilaian < 2 detik; empat browser; Linux/Windows/macOS). b) Sesuaikan dengan perangkat yang tersedia di sekolah | b) **Diputuskan 16 Des 2026**: halaman utama tampil paling lama 3 detik pada koneksi biasa, API baca < 1 detik, penilaian < 2 detik; Chrome, Firefox, dan Edge versi terbaru; Windows 10/11 dan Android. Safari dan macOS tidak termasuk |
| KT-18 | Penempatan kelas saat membuat akun siswa (FR-ADM-03 c, UJ-09) | Skripsi tidak mengatur | a) Kelas wajib dipilih saat membuat siswa. b) Siswa boleh dibuat tanpa kelas lalu ditempatkan kemudian | a) **Diputuskan 14 Des 2026: a)** Diterapkan di `feat/admin-akun` |
| KT-19 | Isian tugas jenis BOTH (FR-SIS-04 b) | Skripsi tidak mengatur | a) Minimal salah satu (teks atau berkas). b) Keduanya wajib | a) **Diputuskan 10 Des 2026: a)** Teks di `feat/pengumpulan-tugas-teks`, berkas di `feat/unggah-berkas` |
| KT-20 | Batas waktu pengerjaan kuis (FR-SIS-05 c, Bagian 4.6) | Skripsi tidak mengatur. Skema memiliki `Quiz.timeLimit` | a) Hitung mundur, kirim otomatis saat habis, server menerima toleransi 60 detik; jawaban tersimpan di server setiap dipilih dan dinilai bila waktu habis tanpa dikirim. b) Tanpa batas waktu; hapus `timeLimit` dari form | a) **Diputuskan 9 Des 2026: a)** |
| KT-21 | Kuis tidak valid dan perubahan kuis (FR-GRU-05 e, Bagian 4.6) | Skripsi tidak mengatur | a) Kuis yang sudah dikerjakan tidak dapat diubah soal/kuncinya, hanya dinonaktifkan; kuis tanpa soal atau dengan soal tanpa tepat satu kunci tidak dapat dikerjakan dan pengirimannya ditolak 422. b) Kuis boleh diubah dan nilai lama dihitung ulang | a) **Diputuskan 9 Des 2026: a)** |
| KT-22 | Pendaftaran akun (Bagian 2.6 butir 2) | Skripsi tidak menyebut pendaftaran mandiri | a) Semua akun dibuat Admin. b) Pendaftaran mandiri dengan persetujuan Admin | a) **Diputuskan 14 Des 2026: a)** Tidak ada halaman pendaftaran; semua akun dibuat di `/admin/users` |
| KT-23 | Relasi orang tua-siswa (Bagian 2.6 butir 4) | Skripsi menyebut akun orang tua "terhubung dengan akun siswa" tanpa kardinalitas | a) Banyak ke banyak (skema `ParentStudent` saat ini). b) Satu orang tua satu anak | a) **Diputuskan 12 Des 2026: a)** |
| KT-24 | Lampiran berkas dari guru pada tugas (FR-GRU-03) | Skripsi tidak mengatur | a) Satu berkas, opsional. b) Hanya teks instruksi | a) **Diputuskan 11 Des 2026: a)** Dibuat di `feat/unggah-berkas` |
| KT-25 | Mengubah dan menghapus tugas yang sudah dikumpulkan siswa (FR-GRU-03 d, FR-GRU-04 e) | Skripsi tidak mengatur | a) Tidak bisa dihapus, hanya dinonaktifkan. Nilai maksimal dan jenis pengumpulan terkunci. Deadline yang dimundurkan menghapus tanda Terlambat dari kiriman yang kini tepat waktu; deadline yang dimajukan tidak membuat kiriman tepat waktu menjadi terlambat. b) Semua boleh diubah dan dihapus beserta jawaban dan nilainya. c) Seperti a), tetapi nilai maksimal dan jenis pengumpulan tetap bisa diubah | **Diputuskan 12 Des 2026: c)** Tugas yang sudah dikumpulkan hanya bisa dinonaktifkan (11 Des). Nilai maksimal boleh diubah asal tidak di bawah nilai tertinggi yang sudah diberikan; angka nilai tetap, persentasenya dihitung ulang. Jenis pengumpulan boleh diubah; jawaban yang sudah masuk tetap sah, jenis baru berlaku untuk kiriman berikutnya (kiriman ulang ke tugas Teks tidak lagi membawa berkas lama). Aturan tanda Terlambat seperti a) |
| KT-26 | Menghapus data induk yang sudah punya data belajar (FR-ADM-02 sampai FR-ADM-06, B13) | Skripsi tidak mengatur. Skema lama memakai `onDelete: Cascade`, sehingga menghapus guru, kelas, atau mapel ikut menghapus materi, tugas, pengumpulan, dan nilai siswa | a) Tolak (409), hanya bisa dinonaktifkan; hapus permanen hanya untuk data yang masih kosong. b) Tidak ada hapus sama sekali, hanya nonaktifkan. c) Hapus beserta semua datanya dengan konfirmasi | a) **Diputuskan 13 Des 2026: a)** Diterapkan di `fix/cascade-hapus`: relasi ke data belajar menjadi `Restrict` (lihat aturan hapus di Bagian 5). Akun orang tua tetap boleh dihapus karena yang hilang hanya tautan ke anak. Hapus akun (`feat/admin-akun`) mengikuti aturan yang sama: guru atau siswa yang punya data belajar dibalas 409 |
| KT-27 | Isian mata pelajaran (FR-ADM-05) | Skripsi tidak mengatur apakah guru pengampu wajib, siapa yang mengubah KKM per mapel (KT-13), dan apakah nama mapel boleh kembar | a) Guru pengampu boleh kosong; admin mengubah KKM 0-100 di form mapel; nama yang sama di kelas yang sama ditolak 409. b) Guru wajib; KKM tetap 75; nama kembar boleh | a) **Diputuskan 13 Des 2026: a)** Diterapkan di `feat/admin-mapel` |
| KT-28 | Aturan form dan hapus akun (FR-ADM-02, FR-ADM-03) | Skripsi tidak mengatur | a) Kata sandi bebas asal tidak kosong (diputuskan 14 Des 2026; batas teknis bcrypt 72 byte); email disimpan dalam huruf kecil dan login tidak membedakan huruf besar dan kecil; admin boleh mereset kata sandi akun lain lewat form ubah dan sesi lama akun itu langsung berakhir; akun guru yang masih mengampu mapel tidak bisa dihapus; akun admin tidak tampil dan tidak bisa diubah dari halaman akun; memindah siswa mengganti seluruh kelasnya dengan satu kelas. b) Aturan lain sesuai keputusan sekolah | a) **Diputuskan 14 Des 2026: a)** dengan kata sandi bebas. Diterapkan di `feat/admin-akun` |
| KT-29 | Aturan tautan orang tua-anak (FR-ADM-04) | Skripsi tidak mengatur apakah akun orang tua wajib langsung punya anak dan apakah siswa nonaktif boleh dihubungkan | a) Akun orang tua boleh dibuat tanpa anak lalu dihubungkan kemudian. b) Siswa nonaktif juga boleh dihubungkan dan ditandai nonaktif di pilihan. Pilihan lain: wajib minimal satu anak; hanya siswa aktif | **Diputuskan 14 Des 2026: a) dan b)** Diterapkan di `feat/admin-tautan-orang-tua`. Orang tua tanpa anak melihat pesan kosong di berandanya (UJ-64) |

Catatan untuk PRD: tabel pertanyaan terbuka di PRD Bagian 11.3 memuat KT-01 s.d. KT-15 dengan ID dan huruf opsi yang sama. Daftar di lampiran ini yang menjadi acuan.

## Lampiran B. Daftar Cacat Kode yang Dirujuk

| Kode | Uraian | Lokasi |
|---|---|---|
| B1 | **Diperbaiki** (`fix/api-foundation`): kepemilikan dicek lewat relasi `teacher.userId` di `src/lib/ownership.ts`. Dulu: POST `/api/materials` membandingkan `Subject.teacherId` (TeacherProfile.id) dengan `user.id` (User.id), sehingga guru selalu mendapat 403 | `src/app/api/materials/route.ts` |
| B2 | **Diperbaiki** (`feat/redesign-ui`, `feat/materi-video-dokumen`): form punya pilihan mapel dan kelas, isian tautan video, dan pilihan berkas dokumen atau gambar. Dulu: form materi tidak memiliki pilihan mapel/kelas dan input berkas/URL, sehingga POST selalu 400 | `src/app/teacher/materials/client-page.tsx` |
| B3 | **Diatasi di kode** (`fix/api-foundation`, helper `findWritableSubject`, ditambah `lockWritableSubject` di `feat/admin-mapel`); skema dibiarkan dan dicatat sebagai keterbatasan (bagian 5.4 butir 6). Rujukan guru tidak konsisten: `Subject.teacherId` ke TeacherProfile, tabel lain ke User | `prisma/schema.prisma` |
| B4 | **Diperbaiki** (`fix/api-foundation`): route API memakai `requireApiRole()` yang mengembalikan 401/403 JSON. Dulu: `redirect()` di dalam `try/catch` membuat akses tanpa sesi berstatus 500 | `src/lib/api-guard.ts` |
| B5 | **Diperbaiki** (`feat/redesign-ui`). Dulu: `requireAdmin()` dikomentari, `/dashboard/admin` dapat dibuka siapa pun | `src/app/dashboard/admin/page.tsx` |
| B6 | **Diperbaiki** (`feat/redesign-ui`): `page.tsx` menjadi server component yang memanggil `requireTeacher()` / `requireStudent()`. Dulu: halaman materi adalah client component tanpa pemeriksaan role di server | `src/app/teacher/materials/page.tsx`, `src/app/student/materials/page.tsx` |
| B7 | **Diperbaiki**. Kuis di `feat/validasi-kuis-server` (zod: judul, minimal 1 soal, 2-6 opsi, tepat 1 kunci, hanya pilihan ganda, batas waktu 1-300 menit; kepemilikan mapel dicek). Tugas di `fix/validasi-tugas` (zod: judul wajib, tenggat di masa depan, nilai maksimal 1-1000, jenis pengumpulan valid; field kosong kini 400, bukan 500) | `src/app/api/assignments/route.ts` |
| B8 | **Diperbaiki** (`fix/sesi-isactive`). Dulu: role dan status akun disimpan di JWT 30 hari tanpa pengecekan ulang ke basis data | `src/lib/auth.ts` |
| B9 | **Diperbaiki** (`feat/api-orang-tua`): orang tua membaca data anak tertaut lewat `/api/parent/children` dan `/api/parent/children/[studentId]/progress`, `/assignments`, `/grades` (`src/lib/parent.ts`); anak lain 403. Akses ADMIN ke data dibangun di langkah admin. Dulu: role PARENT ditolak di semua endpoint data | `src/lib/auth-utils.ts`, `src/app/api/*` |
| B10 | **Diperbaiki** (`feat/validasi-kuis-server`). Dulu: server tidak membatasi `questionType` dan tidak memastikan tepat satu kunci per soal | `src/lib/schemas/quiz.ts` |
| B13 | **Diperbaiki** (`fix/cascade-hapus`, KT-26). Dulu: `onDelete: Cascade` membuat hapus guru, kelas, atau mapel ikut menghapus nilai siswa | `prisma/schema.prisma` |
| B14 | **Diperbaiki** (`fix/api-foundation`). Dulu: role salah dijawab 401, bukan 403 | `src/lib/api-guard.ts` |
| B19 | **Diperbaiki** (`fix/api-foundation`). Dulu: mapel atau kelas nonaktif tetap muncul di form guru | `src/app/api/teacher/data/route.ts` |

B11 s.d. B30 lainnya (ditemukan setelah dokumen ini pertama ditulis) dicatat di STATUS-FITUR.md bagian 4.2.
