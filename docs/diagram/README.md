# Diagram Perancangan Science EduFun Portal

Folder ini berisi diagram perancangan untuk naskah skripsi (bab perancangan). Semua berkas memakai format draw.io (`.drawio`, XML tidak terkompresi). Gayanya hitam putih dengan huruf Helvetica supaya rapi saat dicetak.

## Daftar berkas

| Berkas | Halaman | Isi |
|---|---|---|
| `01-use-case-diagram.drawio` | 5 | Use Case Keseluruhan (18 use case P01 sampai P18 dan aktor Pengguna, Admin, Guru, Siswa, Orang Tua), lalu rincian per aktor: Use Case Admin, Use Case Guru, Use Case Siswa, Use Case Orang Tua |
| `02-activity-diagram.drawio` | 19 | Halaman pertama "Keterangan simbol" (arti tiap simbol), lalu satu halaman per proses, P01 Login sampai P18 Pantau anak. Tiap halaman punya dua lajur: aktor dan Sistem |
| `03-sequence-diagram.drawio` | 19 | Halaman pertama "Keterangan simbol", lalu satu halaman per proses, P01 Login sampai P18 Pantau anak. Garis hidup: aktor, halaman, API, Database (dan Supabase Storage bila ada unggah berkas) |
| `04-erd.drawio` | 2 | ERD lengkap (notasi Chen, dengan atribut) dan ERD ringkas (tanpa atribut, untuk dicetak) |
| `05-lrs.drawio` | 1 | LRS: 16 tabel beserta kolom, tipe, PK, FK, dan kardinalitas |
| `06-deployment-diagram.drawio` | 2 | Produksi (GitHub, Vercel, Supabase PostgreSQL, Supabase Storage, perangkat pengguna) dan Pengembangan (laptop dengan Docker PostgreSQL) |

Nama proses dipakai sama persis di use case, judul halaman activity, dan judul halaman sequence:

P01 Login, P02 Logout, P03 Ganti bahasa, P04 Kelola data guru, P05 Kelola data siswa, P06 Kelola data orang tua, P07 Kelola mata pelajaran, P08 Kelola kelas, P09 Kelola materi, P10 Lihat materi, P11 Kelola tugas, P12 Kumpulkan tugas, P13 Nilai tugas, P14 Kelola kuis, P15 Kerjakan kuis, P16 Lihat hasil kuis, P17 Lihat nilai, P18 Pantau anak.

## Cara membuka dan mengekspor

1. Buka aplikasi draw.io desktop, atau situs app.diagrams.net di browser.
2. Pilih **File > Open from > Device**, lalu pilih berkas `.drawio` dari folder ini.
3. Pindah halaman lewat tab di bagian bawah layar.
4. Untuk naskah, ekspor lewat **File > Export as > PNG** atau **PDF**. Pilih halaman yang ingin diekspor. Untuk PNG, zoom 200% atau lebih membuat teks tetap tajam saat dicetak.

Beberapa halaman lebih besar dari A4: ERD, LRS, use case Keseluruhan/Admin/Guru, dan semua halaman sequence (lebarnya sekitar 900 sampai 1.300 px). Halaman activity muat di A4; yang paling tinggi (P06, P11, P13) cukup diperkecil ke sekitar 90%. Sequence P05, P06, P09, P11, P12, P14, dan P15 paling besar: jika dipaksa muat satu halaman A4, tulisannya tinggal sekitar separuh ukuran. Halaman ini sebaiknya dicetak lanskap atau dipecah menjadi dua gambar, misalnya "Sequence Kelola tugas (bagian 1)" dan "(bagian 2)".

## Keterangan notasi

- **Use case**: aktor di luar batas sistem. Garis polos berarti asosiasi. Panah putus-putus `<<include>>` mengarah dari use case dasar ke use case yang selalu dijalankan. Panah putus-putus `<<extend>>` mengarah dari use case tambahan ke use case dasar. Panah segitiga kosong berarti generalisasi (Admin, Guru, Siswa, dan Orang Tua adalah Pengguna).
- **Activity**: lingkaran hitam adalah titik awal, lingkaran hitam bercincin adalah titik akhir, dan kotak bersudut bulat adalah aktivitas.
  - **Belah ketupat** adalah percabangan (titik keputusan): di sampingnya ada pertanyaan yang diputuskan, misalnya "Data valid?". Tiap garis keluar diberi syarat dalam kurung siku di dekat belah ketupat, misalnya `[valid]` dan `[tidak valid]`. Hanya satu garis yang diikuti.
  - Bila satu aktivitas didatangi lebih dari satu alur, misalnya alur utama dan alur kembali setelah pesan galat, panah-panahnya langsung masuk ke kotak aktivitas itu tanpa simbol penggabungan.
  - Lajur (swimlane) menunjukkan siapa yang mengerjakan aktivitas. Ringkasan semua simbol ada di halaman "Keterangan simbol".
- **Sequence**: bingkai `sd` adalah judul diagram. Garis hidup memakai simbol aktor (pengguna), boundary (halaman web), control (route API atau NextAuth), dan entity (Database, Supabase Storage). Kotak sempit di garis hidup adalah bar aktivasi, yaitu saat objek sedang memproses. Panah penuh adalah pesan, panah putus-putus adalah balasan, dan nomor di depan pesan menunjukkan urutan. Fragmen `alt` berisi pilihan kondisi, `opt` berisi langkah opsional, dan `loop` berisi perulangan; syaratnya ditulis dalam kurung siku. Ringkasan semua simbol ada di halaman "Keterangan simbol".
- **ERD (notasi Chen)**: persegi panjang adalah entitas, belah ketupat adalah relasi, dan elips adalah atribut. Atribut bergaris bawah adalah kunci utama. Kardinalitas (1, 0..1, N, M) ditulis di dekat entitas. Tabel penghubung `ParentStudent` digambar sebagai relasi M:N "memantau", dan `_ClassToStudentProfile` sebagai relasi M:N "terdaftar di".
- **LRS**: tiap kotak adalah tabel. PK berarti kunci utama (tebal dan bergaris bawah), FK berarti kunci tamu. Tanda `?` setelah tipe berarti kolom boleh kosong. Garis menghubungkan kolom FK ke kolom PK yang dirujuk, dengan kardinalitas di kedua ujung.
- **Deployment**: kubus adalah node (perangkat atau lingkungan eksekusi), kotak `<<artifact>>` adalah berkas atau aplikasi yang dipasang, dan garis berlabel adalah jalur komunikasi.

## Sumber

Diagram disusun dari keadaan repo pada commit `94a36b8` (12 Desember 2026):

- `prisma/schema.prisma` untuk ERD dan LRS.
- `docs/SRS.md`: kebutuhan FR, arsitektur (bagian 2), algoritma penilaian kuis (bagian 4), relasi dan kardinalitas (bagian 5.3), halaman dan API termasuk endpoint [Usulan] (bagian 6), dan keputusan KT (Lampiran A).
- `docs/STATUS-FITUR.md` untuk status fitur dan keputusan terbaru.
- Kode di `src/app`, `src/app/api`, dan `src/lib` untuk fitur yang sudah dibuat. Detail Docker dari `docker-compose.yml`.

## Diagram yang masih berupa rancangan

Bagian berikut menggambarkan fitur yang belum dibuat, mengikuti rancangan di SRS. Setelah fiturnya selesai, cocokkan lagi dengan kode dan perbarui diagramnya.

| Fitur | Kebutuhan | Bagian diagram |
|---|---|---|
| Kelola data guru, siswa, orang tua, mata pelajaran, kelas | FR-ADM-02 s.d. FR-ADM-06 | Halaman Use Case Admin; activity P04 sampai P08; sequence P04 sampai P08 (judul bertanda "rancangan") |
| Ubah dan hapus materi, unggah berkas materi | FR-GRU-02 (Sebagian) | Use Case Guru (Ubah materi, Hapus materi, Unggah berkas materi); activity P09 cabang ubah, hapus, dan isian berkas/URL video; sequence P09 bagian bertanda "(rencana)" dan endpoint [Usulan] |
| Pantau anak (orang tua), bagian halaman; API sudah ada (PR #18) | FR-ORT-02 s.d. FR-ORT-04 | Halaman Use Case Orang Tua; activity P18; sequence P18 (judul bertanda "rancangan") |

Hal yang perlu dicek ulang saat fitur di atas dikerjakan:

- **KT-23** sudah diputuskan 12 Des 2026: satu orang tua boleh punya lebih dari satu anak. Diagram P18 dan use case "Pilih anak" sudah sesuai. API orang tua (`/api/parent/children` dan turunannya) sudah dibuat di PR #18; yang masih rancangan adalah halamannya.
- **Hapus permanen data admin** (guru, siswa, orang tua, mapel, kelas) tidak digambar. Yang digambar adalah nonaktifkan, karena menghapus masih bisa ikut menghapus nilai siswa (B13). Jika nanti fitur hapus dibuat, tambahkan cabang hapus di P04 sampai P08.
- Versi PostgreSQL di Supabase, region Vercel, dan port pooler di diagram deployment belum dicek langsung ke dasbor. Sesuaikan labelnya bila berbeda.
