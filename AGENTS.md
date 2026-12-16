# AGENTS.md

Aturan kerja untuk agent AI (Claude Code, Codex, Kilo, dll.) di repo ini. Baca sampai habis sebelum mengubah kode.

## Proyek

EduFun Portal: e-learning berbasis web untuk sekolah (siswa kelas VII, VIII, IX). Nama sekolah belum ditetapkan, jadi jangan menulis nama sekolah di web maupun dokumen. Proyek ini adalah implementasi skripsi, jadi **skripsi adalah sumber kebenaran fitur**.

- Kebutuhan dan status fitur: [docs/SRS.md](docs/SRS.md) (ID `FR-ADM-xx`, `FR-GRU-xx`, `FR-SIS-xx`, `FR-ORT-xx`, `FR-UMM-xx`)
- Prioritas dan urutan pengerjaan: [docs/PRD.md](docs/PRD.md) bagian 9 (milestone M1 sampai M5)
- Keputusan yang belum diambil: SRS Lampiran A (`KT-xx`)

Stack: Next.js 16 (App Router), TypeScript, Tailwind CSS v4, PostgreSQL 16, Prisma 7, NextAuth (credentials, JWT).

## Menyiapkan lingkungan

```bash
docker compose up -d        # PostgreSQL di localhost:5433 (bukan 5432)
npm install                 # otomatis menjalankan prisma generate
npm run db:deploy           # terapkan prisma/migrations ke database
npm run db:seed             # PERINGATAN: menghapus semua data lalu mengisi data demo
npm run dev                 # http://localhost:3000
```

Akun demo (password semua `demo123`): `admin@school.com`, `teacher1@school.com`, `student1@school.com`, `parent1@school.com` (nomor 1 sampai 10 untuk guru, siswa, orang tua).

Jika port 3000 sudah dipakai, kemungkinan besar itu dev server milik user. Pakai server itu, jangan dimatikan.

## Aturan 1: Satu fitur, satu branch

Jangan pernah bekerja langsung di `master`.

1. Mulai dari `master` yang bersih dan terbaru:
   ```bash
   git status                     # harus bersih; kalau tidak, tanya user
   git checkout master && git pull
   git checkout -b feat/<nama-fitur>
   ```
2. Nama branch:
   - `feat/<nama-fitur>` untuk fitur baru, mis. `feat/penilaian-otomatis-kuis`, `feat/dashboard-orang-tua`
   - `fix/<masalah>` untuk perbaikan bug, mis. `fix/logout-redirect`
   - `docs/<topik>` untuk dokumen saja
   - `chore/<topik>` untuk konfigurasi, dependensi, tooling
3. Satu branch berisi satu fitur atau satu item milestone. Kalau di tengah jalan menemukan bug lain yang tidak terkait, catat dan laporkan ke user, jangan dicampur ke branch yang sama.
4. Pesan commit memakai format Conventional Commits dan menyebut ID kebutuhan di badan commit:
   ```
   feat(kuis): hitung nilai otomatis saat siswa mengirim kuis

   Kebutuhan: FR-SIS-06, FR-SIS-07, FR-UMM-02
   ```
5. Push branch, membuka PR, dan merge ke `master` hanya dilakukan setelah user setuju. Jangan pernah force-push ke `master`.

## Aturan 2: Uji sendiri sebelum bilang selesai

Fitur belum selesai sebelum agent **menjalankannya sendiri** dan melihat hasilnya. Kode yang hanya "seharusnya jalan" dianggap belum selesai.

Jalankan semua langkah ini, berurutan:

1. **Typecheck**: `npx tsc --noEmit` harus 0 error.
2. **Lint file yang diubah**: `npx eslint <file-file yang diubah>` harus 0 error dan 0 warning. `npm run lint` (seluruh repo) sudah bersih di `master`; jangan menambah error atau warning baru.
3. **Build**: `npm run build` harus sukses.
4. **Uji jalan (wajib)**: jalankan aplikasi lalu coba fiturnya seperti pengguna sungguhan.
   - **API**: login dengan curl lalu panggil endpoint-nya. Resep login (sudah diuji jalan):
     ```bash
     J=/tmp/cookies.txt; B=http://localhost:3000; rm -f $J
     CSRF=$(curl -s -c $J $B/api/auth/csrf | python3 -c 'import sys,json;print(json.load(sys.stdin)["csrfToken"])')
     curl -s -b $J -c $J -X POST $B/api/auth/callback/credentials \
       --data-urlencode "csrfToken=$CSRF" --data-urlencode "email=student1@school.com" \
       --data-urlencode "password=demo123" --data-urlencode "role=STUDENT" --data-urlencode "json=true"
     curl -s -b $J $B/api/auth/session      # pastikan user dan role benar
     curl -s -b $J $B/api/<endpoint>         # uji endpoint fitur
     ```
     Field `role` wajib diisi (`ADMIN`, `TEACHER`, `STUDENT`, `PARENT`) dan harus cocok dengan akun.
   - **Kasus negatif**: tanpa login harus 401; role yang tidak berhak harus 403; input tidak valid harus 400/422 dengan pesan jelas, bukan 500.
   - **Database**: cek data yang benar-benar tersimpan:
     ```bash
     docker exec elearning-postgres psql -U postgres -d elearning_portal -c 'SELECT ... ;'
     ```
   - **Halaman**: buka halaman terkait di browser (atau `curl` HTML-nya), jalankan alur dari awal sampai akhir, dan cek terminal dev server tidak menampilkan error.
   - **Logika murni** (mis. algoritma penilaian `Skor = benar / total x 100`): uji dengan contoh skripsi (8 dari 10 benar = 80) plus kasus tepi (0 benar, semua benar, soal tidak dijawab). Repo belum punya test runner; kalau butuh unit test, usulkan menambah Vitest di branch `chore/` terpisah dan tanya user dulu.
5. **Laporkan bukti** ke user: perintah yang dijalankan dan hasil ringkasnya, mis. `POST /api/quizzes/<id>/submit sebagai student1 -> 200, score 80, baris Submission tersimpan`. Kalau ada langkah yang tidak bisa dijalankan, katakan terus terang dan jelaskan alasannya. Jangan mengklaim lolos tanpa menjalankan.

## Aturan 3: Selaras dengan skripsi

- Setiap fitur merujuk ID kebutuhan di `docs/SRS.md`. Sebutkan ID itu di commit dan laporan.
- Setelah fitur selesai dan lolos uji, perbarui status kebutuhan tersebut (Selesai/Sebagian/Belum) di `docs/SRS.md` bagian 3 dan `docs/PRD.md` bagian 7 dalam branch yang sama.
- Jangan menambah fitur yang tidak ada di skripsi tanpa persetujuan user. Hal yang tidak diatur skripsi masuk daftar keputusan terbuka (`KT-xx`); jangan memutuskannya diam-diam, tanyakan ke user.
- Skenario Black Box Testing di `docs/SRS.md` bagian 8 (`UJ-xx`) adalah acuan uji. Pakai skenario yang relevan saat menguji fitur.

## Aturan 4: Database

- Perubahan schema lewat migrasi: ubah `prisma/schema.prisma`, jalankan `npm run db:migrate -- --name <nama>`, periksa SQL di `prisma/migrations`, lalu commit bersama kodenya. Jangan memakai `prisma db push`; perubahannya tidak tercatat. Database lain (termasuk Supabase) memakai `npm run db:deploy`.
- Database yang dulu dibuat dengan `db push` ditandai sekali saja: `npx prisma migrate resolve --applied 0_init`.
- Jika schema berubah, perbarui juga `src/lib/seed.ts` supaya seed tetap jalan, lalu uji `npm run db:seed`.
- `npm run db:seed` menghapus semua data. Jangan jalankan jika user sedang memakai data yang tidak boleh hilang; tanya dulu.
- Sebelum `db:migrate`, `db:deploy`, atau `db:seed`, pastikan database tujuannya. `DATABASE_URL` yang terpasang di terminal (misalnya dari proyek lain) mengalahkan isi `.env`; lepas dulu dengan `unset DATABASE_URL`.
- Jangan commit `.env` atau rahasia apa pun.

## Aturan 5: Tampilan (UI)

- Arahan desain akan ditulis di `DESIGN.md`. Jika file itu sudah ada, semua pekerjaan UI wajib mengikutinya.
- Hindari pola UI generik buatan AI: gradient tanpa alasan, emoji di teks UI, warna terlalu banyak, bayangan dan elemen bulat di semua tempat.
- Setiap tombol dan link harus punya aksi nyata. Jangan menaruh link ke halaman yang belum ada.
- Setiap tampilan data wajib punya keadaan kosong, memuat, dan error.
- Semua teks UI masuk ke kamus `src/lib/dictionaries/id.ts` dan `en.ts`, jangan ditulis langsung di komponen.
