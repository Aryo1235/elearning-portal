# 🎓 Informasi Proyek: EduFun Portal (E-Learning Portal)

**EduFun Portal** adalah aplikasi web *E-Learning* ramah anak yang dirancang khusus untuk jenjang Sekolah Dasar (Kelas 1–6). Platform ini memfasilitasi manajemen pembelajaran digital antara Admin Sekolah, Guru, Siswa, dan Orang Tua dalam satu ekosistem terpadu dengan dukungan multi-bahasa (Indonesia & Inggris).

---

## 🛠️ Teknologi Utama (Tech Stack)

| Kategori | Teknologi | Versi |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router) | `16.1.1` |
| **UI Library** | React & React DOM | `19.2.3` |
| **Bahasa** | TypeScript | `^5` |
| **Styling** | Tailwind CSS v4 + `clsx` + `tailwind-merge` | `^4` |
| **Database & ORM** | PostgreSQL (`pg`) + Prisma ORM (`@prisma/adapter-pg`) | `^7.2.0` |
| **Autentikasi** | NextAuth.js (Credentials Provider) + `bcryptjs` | `^4.24.13` |
| **Form & Validasi** | React Hook Form + Zod | `^7.69.0` / `^4.2.1` |
| **Ikon** | Lucide React | `^0.562.0` |

---

## 👥 Peran Pengguna (User Roles) & Fitur

1. **Admin (`ADMIN`)**
   - Mengelola data guru, siswa, dan orang tua.
   - Mengelola kelas (Tingkat 1–6) dan tahun ajaran.
   - Mengelola mata pelajaran serta memantau statistik platform.

2. **Guru (`TEACHER`)**
   - Mengunggah dan mengelola materi pelajaran (`PDF`, `VIDEO`, `TEXT`, `IMAGE`) dengan status `DRAFT` atau `PUBLISHED`.
   - Membuat tugas (*Assignment*) dengan batas waktu (*deadline*) dan tipe pengumpulan (`FILE`, `TEXT`, `BOTH`).
   - Membuat kuis interaktif (*Quiz*) dengan batas waktu, nilai kelulusan, dan tipe soal (`MULTIPLE_CHOICE`, `TRUE_FALSE`, `SHORT_ANSWER`).
   - Menilai tugas/kuis siswa dan memberikan umpan balik (*feedback*).

3. **Siswa (`STUDENT`)**
   - Mengakses materi pembelajaran yang dipublikasikan sesuai kelasnya.
   - Mengumpulkan tugas (*Submission*) dan mengerjakan kuis interaktif.
   - Melihat nilai (*Grade*), persentase, predikat huruf (A/B/C/D), dan progres akademik.

4. **Orang Tua (`PARENT`)**
   - Terhubung ke profil anak melalui relasi `ParentStudent` untuk memantau perkembangan akademik.

---

## 📂 Struktur Direktori

```text
elearning-portal/
├── prisma/
│   ├── schema.prisma                # Skema database PostgreSQL (11 model, 5 enum)
│   └── migrations/                  # Riwayat migrasi database
├── src/
│   ├── app/
│   │   ├── api/                     # Route handlers (assignments, grades, materials, quizzes, dll.)
│   │   ├── auth/login/              # Halaman autentikasi pengguna
│   │   ├── dashboard/               # Dashboard utama berdasarkan role (admin, teacher, student)
│   │   ├── student/                 # Modul siswa (assignments, grades, materials, quizzes)
│   │   └── teacher/                 # Modul guru (assignments, grades, materials, quizzes)
│   ├── components/                  # Komponen UI reusable & Language Switcher
│   ├── contexts/                    # Context provider (termasuk multi-bahasa ID/EN)
│   ├── lib/
│   │   ├── auth.ts & auth-utils.ts  # Konfigurasi NextAuth & helper otorisasi
│   │   ├── prisma.ts                # Inisialisasi Prisma Client
│   │   ├── seed.ts                  # Script seeding data awal (10 data per tabel)
│   │   └── dictionaries/            # Kamus bahasa (lokalisasi)
│   └── types/                       # Definisi tipe TypeScript & deklarasi NextAuth
└── package.json
```

---

## 🗄️ Arsitektur Database (Prisma Schema)

Model utama yang didefinisikan pada `prisma/schema.prisma`:
- **Pengguna & Profil**: `User`, `TeacherProfile`, `StudentProfile`, `ParentProfile`, `ParentStudent`
- **Akademik**: `Class`, `Subject`
- **Pembelajaran & Evaluasi**: `Material`, `Assignment`, `Quiz`, `Question`, `Answer`
- **Penilaian**: `Submission`, `Grade`

---

## 🔌 Endpoint API Internal

| Endpoint | Metode | Deskripsi |
| :--- | :--- | :--- |
| `/api/auth/[...nextauth]` | `GET`, `POST` | Autentikasi sesi NextAuth |
| `/api/materials` | `GET`, `POST` | Mengambil dan membuat materi pembelajaran |
| `/api/student/materials` | `GET` | Mengambil materi khusus untuk kelas siswa |
| `/api/assignments` | `GET`, `POST` | Mengambil dan membuat tugas |
| `/api/quizzes` | `GET`, `POST` | Mengambil dan membuat kuis beserta pertanyaan |
| `/api/grades` | `GET` | Mengambil daftar nilai akademik |
| `/api/teacher/data` | `GET` | Mengambil data kelas dan mata pelajaran yang diampu guru |

---

## 🚀 Panduan Menjalankan Proyek

### 1. Instalasi Dependensi
```bash
npm install
```

### 2. Konfigurasi Environment (`.env`)
Pastikan variabel berikut tersedia di file `.env` atau `.env.local`:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/elearning_portal"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="secret-key-anda"
```

### 3. Inisialisasi Database & Seeding
```bash
# Sinkronisasi skema Prisma ke database PostgreSQL
npm run db:push

# Mengisi database dengan data awal (10 record per tabel)
npm run db:seed
```

### 4. Menjalankan Server Development
```bash
npm run dev
```
Aplikasi dapat diakses di `http://localhost:3000`.

---

## 🔑 Akun Demo (Hasil Seeding `src/lib/seed.ts`)

| Peran | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@school.com` | `demo123` |
| **Guru** | `teacher1@school.com` s/d `teacher10@school.com` | `demo123` |
| **Siswa** | `student1@school.com` s/d `student10@school.com` | `demo123` |
| **Orang Tua** | `parent1@school.com` s/d `parent10@school.com` | `demo123` |
