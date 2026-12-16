# Science EduFun Portal

E-learning berbasis web untuk MTs Persis 1 Bogor, kelas VII, VIII, dan IX. Dibuat sebagai implementasi skripsi. Antarmuka tersedia dalam bahasa Indonesia (bawaan) dan Inggris.

## Fitur per peran

- **Admin**: mengelola akun guru, siswa, dan orang tua, kelas, mata pelajaran beserta KKM, serta hubungan orang tua dan anak. Beranda menampilkan jumlah akun, kelas, dan mapel.
- **Guru**: membuat, mengubah, dan menghapus materi (teks, dokumen, gambar, tautan video), tugas, dan kuis pilihan ganda. Menilai tugas, memberi umpan balik, dan melihat hasil kuis per siswa.
- **Siswa**: membaca materi kelasnya, mengumpulkan tugas (teks atau berkas), mengerjakan kuis dengan hitung mundur dan nilai otomatis, serta melihat nilai.
- **Orang tua**: melihat ringkasan, tugas, dan nilai anak yang terhubung ke akunnya.

Semua akun dibuat oleh admin; tidak ada pendaftaran mandiri. Daftar kebutuhan lengkap ada di [docs/SRS.md](docs/SRS.md).

## Teknologi

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, PostgreSQL 16, Prisma 7, NextAuth 4 (email dan kata sandi, sesi JWT), zod 4, dan Supabase Storage untuk berkas.

## Menjalankan di komputer sendiri

Yang dibutuhkan: Node.js 20.19 ke atas, 22.12 ke atas, atau 24, serta Docker.

```bash
git clone https://github.com/Aryo1235/elearning-portal.git
cd elearning-portal
cp .env.example .env        # lalu isi NEXTAUTH_SECRET
docker compose up -d        # PostgreSQL di localhost:5433
npm install
npm run db:deploy           # buat tabel dari prisma/migrations
npm run db:seed             # isi data demo
npm run dev                 # http://localhost:3000
```

`npm run db:seed` **menghapus semua data** di database yang ditunjuk `DATABASE_URL`, lalu mengisinya dengan data demo. Periksa `DATABASE_URL` sebelum menjalankannya. Variabel `DATABASE_URL` yang sudah terpasang di terminal (misalnya dari proyek lain) mengalahkan isi `.env`; cek dengan `echo $DATABASE_URL` dan lepas dengan `unset DATABASE_URL`.

Unggah berkas butuh `SUPABASE_URL` dan `SUPABASE_SECRET_KEY`. Tanpa keduanya, fitur lain tetap bisa dipakai.

### Akun demo

Semua memakai kata sandi `demo123`. Di halaman masuk, pilih peran yang sesuai dengan akunnya.

| Peran | Email |
|---|---|
| Admin | `admin@school.com` |
| Guru | `teacher1@school.com` sampai `teacher10@school.com` |
| Siswa | `student1@school.com` sampai `student10@school.com` |
| Orang tua | `parent1@school.com` sampai `parent10@school.com` |

## Perintah

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` lalu `npm run start` | Versi produksi |
| `npm run lint` | Memeriksa kode dengan ESLint |
| `npx tsc --noEmit` | Memeriksa tipe TypeScript |
| `npm run db:deploy` | Menerapkan migrasi di `prisma/migrations` ke database |
| `npm run db:migrate -- --name <nama>` | Membuat migrasi baru setelah `prisma/schema.prisma` diubah, lalu menerapkannya di database lokal |
| `npm run db:seed` | Menghapus semua data lalu mengisi data demo |
| `npm run db:studio` | Melihat isi database |

## Susunan folder

```
prisma/schema.prisma     Schema database
src/app/                 Halaman per peran (admin, teacher, student, parent) dan route API (api/)
src/components/          Komponen yang dipakai bersama
src/contexts/            Pilihan bahasa
src/lib/                 Logika server, skema validasi (schemas/), kamus teks (dictionaries/), dan seed
docs/                    SRS, PRD, status fitur, dan diagram UML
```

## Dokumen

- [docs/SRS.md](docs/SRS.md): kebutuhan sistem, rancangan data, dan skenario uji
- [docs/PRD.md](docs/PRD.md): prioritas dan milestone
- [docs/STATUS-FITUR.md](docs/STATUS-FITUR.md): status terbaru tiap fitur dan bug
- [docs/HASIL-UJI.md](docs/HASIL-UJI.md): hasil uji black box, kecepatan, dan kompatibilitas untuk Bab 4
- [docs/diagram/](docs/diagram/): diagram UML untuk naskah skripsi
- [DESIGN.md](DESIGN.md): arahan tampilan
- [AGENTS.md](AGENTS.md): aturan kerja di repo ini

## Deploy

Situs live berjalan di Vercel dengan database dan penyimpanan Supabase. Setiap merge ke `master` otomatis ter-deploy. Isi variabel yang ada di `.env.example` di pengaturan proyek Vercel, dengan `NEXTAUTH_SECRET` yang berbeda dari lokal. Bila ada migrasi baru, jalankan `npm run db:deploy` ke database Supabase sebelum merge.
