# Informasi Proyek: Science EduFun Portal

E-learning berbasis web untuk MTs Persis 1 Bogor (kelas VII, VIII, dan IX). Admin sekolah, guru, siswa, dan orang tua memakai satu aplikasi, dalam bahasa Indonesia atau Inggris. Kebutuhan lengkap ada di [docs/SRS.md](docs/SRS.md), cara menjalankan ada di [README.md](README.md).

## Teknologi Utama

| Kategori | Teknologi | Versi |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router) | `16.1.1` |
| **UI Library** | React & React DOM | `19.2.3` |
| **Bahasa** | TypeScript | `^5` |
| **Styling** | Tailwind CSS v4 + `clsx` + `tailwind-merge` | `^4` |
| **Database & ORM** | PostgreSQL (`pg`) + Prisma ORM (`@prisma/adapter-pg`) | `^7.2.0` |
| **Autentikasi** | NextAuth.js (Credentials Provider) + `bcryptjs` | `^4.24.13` |
| **Validasi** | Zod | `^4.2.1` |
| **Penyimpanan berkas** | Supabase Storage (bucket `berkas`) | |
| **Ikon** | Lucide React | `^0.562.0` |

## Peran Pengguna dan Fitur

1. **Admin (`ADMIN`)**
   - Mengelola akun guru, siswa, dan orang tua, termasuk penempatan kelas siswa dan hubungan orang tua dengan anak.
   - Mengelola kelas (VII, VIII, IX) dan tahun ajaran, serta mata pelajaran per kelas beserta guru pengampu dan KKM.
   - Melihat jumlah akun, kelas, dan mapel di Beranda.
2. **Guru (`TEACHER`)**
   - Membuat, mengubah, dan menghapus materi (`TEXT`, `PDF`, `VIDEO`, `IMAGE`) dengan status `DRAFT` atau `PUBLISHED`.
   - Membuat tugas dengan tenggat dan cara pengumpulan (`FILE`, `TEXT`, `BOTH`), lalu menilai dan memberi umpan balik.
   - Membuat kuis pilihan ganda dengan batas waktu dan melihat hasil per siswa.
3. **Siswa (`STUDENT`)**
   - Membuka materi terbit di kelasnya, mengumpulkan tugas, dan mengerjakan kuis yang dinilai otomatis.
   - Melihat nilai dan status tuntas terhadap KKM.
4. **Orang Tua (`PARENT`)**
   - Melihat ringkasan, tugas, dan nilai anak yang dihubungkan admin.

## Struktur Direktori

```text
elearning-portal/
├── prisma/schema.prisma     # Skema database PostgreSQL (15 model, 5 enum)
├── src/
│   ├── app/
│   │   ├── api/             # Route handlers
│   │   ├── auth/            # Halaman masuk dan galat login
│   │   ├── dashboard/       # Beranda per peran
│   │   ├── admin/           # Akun, kelas, mata pelajaran
│   │   ├── teacher/         # Materi, tugas, kuis, nilai
│   │   ├── student/         # Materi, tugas, kuis, nilai
│   │   └── parent/          # Tugas dan nilai anak
│   ├── components/          # Komponen bersama
│   ├── contexts/            # Pilihan bahasa
│   ├── lib/                 # Logika server, schemas/ (validasi), dictionaries/ (teks), seed.ts
│   └── types/               # Tipe respons API dan NextAuth
└── docs/                    # SRS, PRD, status fitur, diagram UML
```

## Model Database

- **Pengguna dan profil**: `User`, `TeacherProfile`, `StudentProfile`, `ParentProfile`, `ParentStudent`
- **Akademik**: `Class`, `Subject`
- **Pembelajaran**: `Material`, `Assignment`, `Quiz`, `Question`, `Answer`
- **Penilaian**: `Submission`, `QuizAnswer`, `Grade`

Rincian tiap kolom ada di SRS bagian 5.

## Endpoint API

Semua endpoint selain login butuh sesi dan memeriksa peran: 401 bila belum login, 403 bila peran tidak berhak.

| Endpoint | Metode | Kegunaan |
| :--- | :--- | :--- |
| `/api/auth/[...nextauth]` | `GET`, `POST` | Login, logout, dan sesi |
| `/api/admin/users`, `/api/admin/users/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Akun guru, siswa, dan orang tua |
| `/api/admin/classes`, `/api/admin/classes/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Kelas |
| `/api/admin/subjects`, `/api/admin/subjects/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Mata pelajaran |
| `/api/admin/stats` | `GET` | Angka ringkas di Beranda admin |
| `/api/teacher/data` | `GET` | Mapel dan kelas yang diampu guru |
| `/api/materials`, `/api/materials/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Materi buatan guru |
| `/api/materials/upload` | `POST` | Alamat unggah berkas materi |
| `/api/student/materials` | `GET` | Materi terbit di kelas siswa |
| `/api/assignments`, `/api/assignments/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Tugas |
| `/api/assignments/upload`, `/api/assignments/[id]/upload` | `POST` | Alamat unggah lampiran guru dan jawaban siswa |
| `/api/assignments/[id]/submit` | `POST` | Siswa mengumpulkan tugas |
| `/api/assignments/[id]/submissions` | `GET` | Daftar pengumpulan untuk guru |
| `/api/submissions/[id]/grade` | `PATCH` | Nilai dan umpan balik tugas |
| `/api/quizzes`, `/api/quizzes/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Kuis |
| `/api/quizzes/[id]/start`, `/answers`, `/submit` | `POST`, `PUT`, `POST` | Mulai, simpan jawaban, dan kirim kuis |
| `/api/quizzes/[id]/results` | `GET` | Hasil kuis per siswa untuk guru |
| `/api/grades` | `GET` | Rekap nilai |
| `/api/parent/children` | `GET` | Daftar anak yang terhubung |
| `/api/parent/children/[studentId]/progress`, `/assignments`, `/grades` | `GET` | Ringkasan, tugas, dan nilai anak |

Cara menjalankan dan akun demo ada di [README.md](README.md).
