# DESIGN.md

Arahan desain Science EduFun Portal. Semua pekerjaan UI wajib mengikuti file ini (lihat `AGENTS.md` Aturan 5). Versi ini menggantikan arahan biru tua dan oranye sebelumnya, yang dinilai pemilik proyek masih terasa buatan AI.

Dua alat dipakai saat bekerja, bukan diaudit belakangan:

- **taste-skill** (`design-taste-frontend` 2.5.1): sumber sistem visual (satu sistem, palet hasil undian, huruf, tombol, navigasi, aturan teks).
- **antislop**: filter. Setiap keputusan di file ini punya alasan satu baris.

---

## 1. Keputusan pemilik proyek

| Aspek | Keputusan |
|---|---|
| Palet | `teal-on-paper` hasil undian taste-skill: teal tua di atas kertas |
| Warna sekunder | Mustard `#E8B030`, dipilih pemilik proyek supaya tampilan tidak hanya hijau |
| Kerangka | Sidebar terang di kiri dan header di atas isi, dipilih pemilik proyek |
| Huruf | Urbanist (judul dan teks), DM Mono (tanggal dan angka) |
| Tema | Terang saja, tanpa mode gelap |
| Radius | `soft`: 8 / 12 / 20 px |
| Tombol | Bentuk pil (hasil undian) |
| Tanda | Inisial "S" di samping nama (hasil undian), sampai sekolah memberi logo resmi |
| Ikon | Lucide, terbatas (bagian 8) |
| Mode antislop | Diterapkan saat bekerja |

Masalah tampilan lama yang harus hilang (keluhan pemilik proyek):

1. **Alur dan isi kurang jelas.** Pengguna tidak langsung tahu apa yang harus dikerjakan.
2. **Halaman terasa kosong dan datar.** Semua judul kecil, semua blok sama berat.
3. **Kotak bergaris di mana-mana.** Kartu bergaris berisi kartu bergaris.
4. **Sidebar biru gelap.** Terlalu berat dan terlalu umum untuk dashboard.
5. **Halaman login generik.** Kartu di tengah layar kosong.

Setiap bagian di bawah menyebut masalah mana yang dijawabnya.

**Dial: ENERGY 2 / RHYTHM 2 / MOTION 1**

- ENERGY 2: judul lebih besar, satu blok teal pekat per layar, dan aksen mustard di titik penting, supaya halaman punya titik berat (masalah 2). Tetap aplikasi kerja, bukan halaman promosi.
- RHYTHM 2: pola halaman konsisten (kepala halaman, blok fokus, daftar), dengan satu pemecah ritme per layar, yaitu blok fokus teal.
- MOTION 1: hanya respons hover, tekan, fokus, dan buka-tutup. Tidak ada animasi masuk saat scroll.

**Design Read:** aplikasi e-learning sekolah (dashboard per role) untuk siswa MTs kelas VII sampai IX, guru, admin, dan orang tua, dengan bahasa visual kertas dan tinta teal yang lapang dan tegas, beraksen mustard, dial ENERGY 2 / RHYTHM 2 / MOTION 1.

### 1.1 Bagian taste-skill yang tidak dipakai

taste-skill ditulis untuk situs perusahaan dan halaman pemasaran. Aplikasi ini adalah perangkat lunak yang dipakai setiap hari, jadi bagian berikut **tidak** berlaku:

| Bagian taste-skill | Alasan tidak dipakai |
|---|---|
| Satu section per layar, hero di layar pertama | Halaman aplikasi berisi daftar kerja yang panjangnya mengikuti data, bukan cerita bergulir |
| Undian hero, "moment", efek shader, scene WebGL | Mengganggu pekerjaan harian dan memberatkan ponsel murah milik siswa |
| Foto stok | Foto stok bukan foto sekolah ini. Hanya foto asli dari sekolah yang boleh dipakai (bagian 6) |
| Animasi masuk hero di setiap halaman | Berpindah halaman di aplikasi harus terasa instan |
| Skrip `gate.mjs`, `consistency.mjs`, `check.mjs` | Pemeriksanya mengukur halaman pemasaran (tinggi section, hero). Pengujian mengikuti `AGENTS.md` Aturan 2 |

Yang **dipakai**: satu sistem (satu bentuk tombol, satu resep kartu, satu keluarga radius, satu gaya link), paling banyak dua kotak bersarang, daftar terbuka yang dipisah garis rambut, header dengan garis rambut, skala huruf, aturan teks, angka gerak hover dan tekan, aturan aksesibilitas.

---

## 2. Warna

Nilai warna inti berasal dari blok `:root` yang dicetak `start.mjs css --palette teal-on-paper --type urbanist --radius soft`, tidak diubah; hanya namanya disesuaikan untuk Tailwind. Warna sekunder mustard (2.2) ditambahkan atas permintaan pemilik proyek. Semua rasio kontras sudah dihitung (WCAG AA: 4,5:1 teks biasa, 3:1 teks besar dan batas kontrol).

### 2.1 Palet inti

| Token | Hex | Dipakai untuk | Rasio |
|---|---|---|---|
| `paper` (`--p-bg`) | `#F7F9F8` | Latar semua halaman | |
| `surface` (`--p-surface`) | `#EBF0EE` | Isi kartu, baris saat hover, kerangka memuat | |
| `ink` (`--p-ink`) | `#06525C` | Semua teks isi dan judul | 8,38 di `paper`, 7,70 di `surface` |
| `muted` (`--p-muted`) | `#2F737D` | Hanya label dan keterangan (tanggal kecil, nama mapel, jumlah) | 5,13 di `paper`, 4,71 di `surface` |
| `action` (`--p-action`) | `#06525C` | Isi tombol utama, link, garis halaman aktif | Teks `paper` di atasnya 8,38 |
| `action-hover` | `#04434B` | Hover tombol utama (14% ke arah gelap) | Teks `paper` di atasnya 10,4 |
| `inverse` (`--p-inv-bg`) | `#06525C` | Latar blok fokus (bagian 5.3) dan panel login | |
| `inverse-surface` (`--p-inv-surface`) | `#205D66` | Kotak di dalam blok teal, bila perlu | Teks `paper` 7,05 |
| `inverse-ink` (`--p-inv-ink`) | `#F7F9F8` | Teks di blok teal | 8,38 |
| `inverse-muted` (`--p-inv-muted`) | `#C1D0D2` | Label di blok teal | 5,58 di `inverse`, 4,69 di `inverse-surface` |

Alasan palet: teal tua dekat dengan warna pelajaran IPA (air, daun, laboratorium) tanpa jatuh ke biru-ungu khas AI. Satu warna tinta untuk teks dan aksi membuat antarmuka 90 sampai 95 persen netral, sehingga satu-satunya blok pekat (blok fokus) langsung terlihat.

### 2.2 Warna sekunder: mustard

Pemilik proyek meminta warna kedua supaya tampilan tidak hanya hijau. Mustard dipilih karena paling kontras dengan teal tua dan terasa hangat tanpa berteriak.

| Token | Hex | Dipakai untuk | Rasio |
|---|---|---|---|
| `secondary` | `#E8B030` | Isi item menu aktif di sidebar, tombol di dalam blok teal, angka besar di blok teal | Teks `ink` di atasnya 4,51; mustard di atas `inverse` 4,51 (hanya angka besar 40px ke atas) |
| `secondary-hover` | `#F0BE4A` | Hover tombol mustard | Teks `ink` di atasnya 5,14 |
| `secondary-ink` | `#7A5600` | Teks mustard gelap: status tenggat dekat (`due`) | 6,29 di `paper`, 5,77 di `surface`, 5,91 di `secondary-tint` |
| `secondary-tint` | `#FBF1D6` | Latar lembut: avatar inisial di header | Teks `ink` di atasnya 7,87 |

Aturan mustard:

- Mustard adalah **aksen**, bukan warna kedua untuk semua hal. Per layar paling banyak tiga tempat: item menu aktif, isi blok fokus (angka dan tombol), dan teks tenggat dekat.
- Mustard tidak dipakai untuk judul, latar section, garis hias, ikon, atau tombol utama di luar blok teal. Tombol utama tetap teal.
- Teks mustard terang (`#E8B030`) hanya boleh di atas teal dan berukuran 40px ke atas. Untuk teks biasa di atas kertas pakai `secondary-ink`.
- `secondary-tint` di atas `surface` hampir tidak terlihat (1,02:1), jadi tidak dipakai sebagai penanda keadaan; penanda menu aktif memakai mustard penuh.

### 2.3 Garis

| Token | Hex | Dipakai untuk | Rasio |
|---|---|---|---|
| `rule` | `#D3DEDB` | Garis rambut 1px: bawah header, tepi sidebar, pemisah baris daftar | Dekoratif, tidak membawa arti |
| `control` | `#7A9396` | Batas input, select, checkbox, tombol sekunder | 3,08 di `paper`, 3,26 di putih (memenuhi 3:1) |

### 2.4 Warna status

Status adalah warna fungsi, bukan warna merek. Selalu berupa **teks berwarna** dengan kata yang jelas, tanpa latar berwarna dan tanpa kapsul.

| Status | Token | Hex | Rasio di `paper` / `surface` | Contoh |
|---|---|---|---|---|
| Selesai, tuntas, informasi | `ink` | `#06525C` | 8,38 / 7,70 | "Sudah dikumpulkan", "Tuntas", "Belum dinilai" |
| Tenggat dekat (2 hari atau kurang), belum dikumpulkan | `due` (= `secondary-ink`) | `#7A5600` | 6,29 / 5,77 | "Sisa 2 hari" |
| Terlambat, gagal, error | `danger` | `#B42318` | 6,22 / 5,71 | "Terlambat", "Belum tuntas", pesan error |

`due` memakai mustard gelap, keluarga warna sekunder. Di daftar artinya tunggal: *ini perlu dikerjakan sekarang*.

### 2.5 Yang dilarang

- Gradient, glow, latar berpola, blur di navigasi.
- Ungu dan lavender dalam bentuk apa pun.
- Warna di luar bagian 2, termasuk oranye, kuning terang, atau hijau lain selain teal. Warna baru (misalnya untuk grafik nilai) ditambahkan ke file ini dulu beserta alasannya.
- Mode gelap, `prefers-color-scheme: dark`, kelas `dark:`.
- Latar berwarna untuk status, label kecil berbentuk kapsul, titik status.

---

## 3. Tipografi

**Urbanist** untuk semua teks, **DM Mono** untuk tanggal, jam, dan angka nilai. Keduanya dimuat lewat `next/font/google`.

Alasan: Urbanist geometris dan bersih, tetap hangat di bobot 500, sehingga judul besar terasa ramah untuk siswa MTs tanpa terlihat kekanak-kanakan. DM Mono membuat tanggal dan nilai sejajar rapi dan menjadi motif identitas (bagian 7).

### 3.1 Skala

Desktop / ponsel (di bawah 640px). Sidebar berganti ke laci yang dibuka tombol "Menu" di bawah 1024px.

| Peran | Ukuran / tinggi baris | Tebal | Tracking |
|---|---|---|---|
| Judul halaman (H1) | 44 / 48, ponsel 32 / 36 | 500 | -0.03em |
| Angka fokus (nilai, tanggal di blok fokus) | 56 / 56, ponsel 40 / 40, DM Mono | 500 | -0.04em |
| Judul bagian (H2) | 28 / 34, ponsel 24 / 30 | 500 | -0.03em |
| Judul baris dan kartu (H3) | 20 / 28, ponsel 18 / 26 | 500 | -0.01em |
| Lead di bawah H1 | 18 / 28, ponsel 16 / 26 | 400 | 0 |
| Teks isi | 16 / 26 | 400 | 0 |
| Kecil (meta baris) | 14 / 22 | 400 | 0 |
| Label (field, kolom tabel) | 13 / 18 | 500 | 0 |
| Tanggal di baris daftar | 28 / 28, ponsel 24 / 24, DM Mono | 500 | -0.02em |

Aturan:

- Judul tidak pernah 600, 700, atau 800. Tebal 500 dengan ukuran besar memberi hierarki tanpa terasa berteriak. Ini jawaban masalah 2: hierarki datang dari ukuran.
- Teks isi minimal 16px. Hanya meta (14) dan label (13) yang lebih kecil.
- Huruf kalimat di semua judul dan tombol ("Tugas minggu ini", bukan "Tugas Minggu Ini"). Tidak ada huruf besar semua.
- `muted` hanya untuk label dan meta. Kalimat yang harus dibaca selalu `ink`.
- Angka di tabel memakai `tabular-nums`.

---

## 4. Tata letak

### 4.1 Kerangka: sidebar terang dan header (masalah 4)

Sidebar biru gelap diganti sidebar **terang**, ditambah header di atas area isi:

- **Sidebar (1024px ke atas):** lebar 248px, menempel di kiri, latar `surface`, garis rambut `rule` 1px di kanan. Tanpa bayangan.
  - Atas: tanda inisial dan nama "Science EduFun" setinggi 64px, dipisah garis rambut, sejajar dengan header.
  - Tengah: item halaman 16px 500 `ink`, tinggi 44px, radius 8: **Beranda, Materi, Tugas, Kuis, Nilai**. Hanya halaman yang sudah ada (admin saat ini Beranda, Kelas, Mata pelajaran, dan Akun pengguna). Setiap item diawali ikonnya (bagian 8).
  - Item aktif: isi `secondary` (mustard) dengan teks `ink` (4,51:1) dan `aria-current="page"`. Hover item lain: latar `paper`. Tidak ada garis warna di tepi kiri.
  - Bawah: nama pengguna, role (`muted`), dan tombol "Keluar", dipisah garis rambut.
- **Header:** tinggi 64px, latar `paper`, garis rambut `rule` di bawah, menempel di atas area isi (`position: sticky`). Tanpa bayangan, tanpa blur.
  - Kiri: nama sekolah dan role ("MTs Persis 1 Bogor · Siswa"), 14px.
  - Kanan: tombol bahasa (EN / ID) dan tombol akun berupa inisial nama (lingkaran 36px, latar `secondary-tint`, teks `ink`) yang membuka menu kecil berisi nama, role, dan "Keluar".
- **Di bawah 1024px:** sidebar disembunyikan. Header menampilkan tombol "Menu" (dengan `aria-expanded`) di kiri. Tombol itu membuka laci dari kiri berisi isi sidebar yang sama (lebar 280px, latar `surface`, lapisan belakang teal 40%). Laci tertutup dengan tombol tutup, Escape, klik di luar, atau memilih halaman; fokus terkunci di dalam laci selama terbuka.

Alasan: sidebar membuat semua halaman terlihat sekaligus dan tetap di tempat yang sama (penting untuk siswa yang baru belajar memakai portal). Latar terang menjawab keluhan sidebar gelap yang berat, dan mustard pada item aktif membuat posisi pengguna langsung terlihat.

### 4.2 Lebar dan tepi

- Isi di dalam `.wrap` selebar maksimal 1120px, tepi kiri dan kanan sama: 40px desktop, 24px tablet, 20px ponsel.
- Header memakai `.wrap` yang sama dengan isi, jadi teks header sejajar dengan judul halaman di bawahnya.

### 4.3 Pola halaman

Setiap halaman memakai urutan yang sama (RHYTHM 2):

1. **Kepala halaman**: H1 yang menamai halaman, lalu satu kalimat lead yang menyebut konteks nyata dari data ("Kelas VIII-A. 3 tugas belum dikumpulkan."). Satu tombol utama di kanan bila role itu punya aksi pembuat (guru: "Buat tugas"). Di ponsel tombol turun ke bawah lead dan selebar layar. Jarak atas 48px, jarak ke isi 40px.
2. **Blok fokus** (hanya di Beranda, bagian 5.3): satu blok teal pekat.
3. **Daftar** yang dikelompokkan menurut keadaan (bagian 5.1), dengan H2 per kelompok.

### 4.4 Jarak

Skala: 4, 8, 12, 16, 24, 32, 48, 64, 96.

| Tempat | Jarak |
|---|---|
| Antar baris teks dalam satu baris daftar | 4 |
| Antar kontrol dalam form | 24 |
| Padding baris daftar (atas dan bawah) | 20 |
| Padding kartu dan blok fokus | 32 desktop, 24 ponsel |
| Antar kelompok daftar | 48 desktop, 40 ponsel |
| Bawah halaman | 96 desktop, 64 ponsel |

Jarak sengaja tidak seragam: jarak dalam satu kelompok rapat, antar kelompok lapang. Whitespace yang membedakan kelompok, bukan garis kotak.

---

## 5. Komponen

### 5.1 Daftar terbuka (masalah 3)

Pengganti kartu bergaris. Tugas, kuis, materi, pengumpulan, dan nilai ditampilkan sebagai **baris terbuka** langsung di atas `paper`:

- Tanpa kotak luar. Setiap baris dipisah garis rambut `rule` 1px di atas, dan daftar ditutup satu garis di bawah baris terakhir.
- Susunan baris (desktop): kolom tanggal 72px (DM Mono, bagian 7) | judul H3 dan satu baris meta 14px `muted` (mapel, kelas, guru) | status (teks berwarna, bagian 2.3) | satu aksi berupa link teks ("Kerjakan", "Nilai", "Buka").
- Di ponsel: tanggal tetap di kiri, status dan aksi turun ke bawah judul. Seluruh baris adalah target sentuh, minimal 64px tinggi.
- Bila seluruh baris bisa diklik: hover mengubah latar baris menjadi `surface` (dengan radius 12 dan padding samping 16, sehingga teks tidak bergeser), judul mendapat garis bawah. Tidak ada efek angkat pada baris.
- Daftar dikelompokkan menurut keadaan, bukan hanya diurutkan. Contoh siswa di halaman Tugas: **Perlu dikerjakan** (tenggat terdekat di atas), **Sudah dikumpulkan**, **Lewat tenggat**. Kelompok kosong tidak ditampilkan. Ini jawaban masalah 1: pengguna langsung melihat yang harus dikerjakan.

Tabel (rekap nilai guru, data admin) memakai gaya yang sama: tanpa kotak luar, kepala kolom label 13px 500 `muted`, baris dipisah garis rambut. Di bawah 768px tabel berubah menjadi baris bertumpuk; rekap nilai yang lebar boleh scroll horizontal di dalam wadahnya sendiri dengan kolom nama tetap di kiri.

### 5.2 Kartu: satu resep

Kartu jarang dipakai. Hanya untuk satu kelompok isi yang berdiri sendiri: isi materi, form panjang di halaman, ringkasan nilai satu mapel.

- Latar `surface`, **tanpa garis tepi**, tanpa bayangan, radius 12, padding 32 (ponsel 24).
- Paling banyak dua kotak bersarang (halaman > kartu). Tidak pernah teks di dalam kotak di dalam kotak.
- Kartu yang berisi link: hover naik 2px dan latar satu langkah lebih gelap. Kartu tanpa link: tidak bergerak.

### 5.3 Blok fokus (masalah 1 dan 2)

Setiap Beranda punya **satu** blok teal pekat (`inverse`, radius 20, padding 32) di bawah kepala halaman. Isinya satu hal yang paling penting untuk role itu, dengan satu tombol:

| Role | Isi blok fokus | Tombol |
|---|---|---|
| Siswa | Tugas atau kuis dengan tenggat terdekat: tanggal besar DM Mono, judul, mapel, sisa waktu | "Kerjakan tugas" atau "Kerjakan kuis" |
| Guru | Jumlah pengumpulan yang belum dinilai, dari data nyata | "Nilai pengumpulan" |
| Orang tua | Tugas anak yang belum dikumpulkan dan nilai terbaru | "Lihat nilai anak" |
| Admin | Jumlah akun per role dari database | Aksi kelola yang sudah ada |

- Teks `inverse-ink`, label `inverse-muted`. Angka besar (tanggal, jumlah, nilai) memakai mustard `secondary`. Tombol di blok ini berisi mustard dengan teks `ink` (varian `inverse`).
- Bila tidak ada yang perlu dikerjakan, blok tetap tampil dengan kalimat jujur ("Tidak ada tugas yang menunggu.") dan tanpa tombol. Blok tidak pernah diisi angka karangan.
- Hanya satu blok teal per layar. Di bawahnya halaman kembali tenang.

Alasan: halaman lama tidak punya titik berat. Satu blok pekat memberi tempat pertama untuk mata dan langsung menjawab "apa yang harus saya kerjakan sekarang".

### 5.4 Tombol

Bentuk pil (radius penuh) hanya untuk tombol. Input, kartu, dan blok tetap bersudut 8, 12, dan 20, sehingga pil menjadi tanda "ini bisa ditekan".

| Varian | Tampilan | Dipakai untuk |
|---|---|---|
| Utama | Latar `action`, teks `paper`, hover `action-hover` | **Tepat satu per layar**: "Kumpulkan tugas", "Simpan nilai", "Masuk ke portal" |
| Utama mustard (`inverse`) | Latar `secondary`, teks `ink`, hover `secondary-hover` | Hanya di dalam blok teal |
| Sekunder | Tanpa isi, garis 1px `control`, teks `ink`; hover latar `surface` dan garis `ink` | "Batal", "Unduh materi" |
| Bahaya | Tanpa isi, garis dan teks `danger` | "Hapus", selalu lewat dialog konfirmasi |
| Link teks | Teks `ink` 500 dengan garis bawah tipis | Aksi di baris daftar: "Kerjakan", "Nilai", "Buka" |

- Tinggi 44px, label 16px 500, padding samping 24px. Versi kecil di dalam dialog sempit: tinggi 40px, padding 20px, tetap 16px.
- Label selalu kata kerja dan objek ("Kumpulkan tugas", "Kirim jawaban", "Simpan perubahan"). Dilarang: "Mulai", "Selengkapnya", "Lihat lebih", "Klik di sini", "Get started", "Learn more", "Explore".
- Tanpa panah dekoratif. Panah hanya untuk soal sebelumnya dan berikutnya di kuis.
- Saat memproses: tombol nonaktif, label berubah ("Menyimpan..."), lebar tetap.

### 5.5 Form

- Label 13px 500 `ink` selalu terlihat di atas field. Placeholder bukan label.
- Field wajib ditandai teks "(wajib)" di label.
- Input dan select: tinggi 48px, latar putih, garis 1px `control`, radius 8, teks 16px (mencegah zoom otomatis di iPhone). Fokus: garis `ink` 2px.
- Error di bawah field: 14px `danger`, kalimat yang menjelaskan cara memperbaiki ("Tenggat harus setelah hari ini."). Field yang salah mendapat `aria-invalid` dan garis `danger`.
- Pilihan berkas: tombol sekunder "Pilih berkas" (menjadi "Ganti berkas" setelah terisi) dengan nama dan ukuran berkas di atasnya dan link "Hapus berkas" di sebelahnya. Input bawaan browser disembunyikan secara visual karena teksnya tidak mengikuti bahasa portal. Saat mengunggah, label tombol kirim menampilkan persen.
- Form pendek (buat tugas, buat kuis) dibuka di dialog. Tombol utama dialog di kanan bawah, "Batal" di kirinya.

### 5.6 Dialog

Latar `paper`, radius 20, padding 32, lebar maksimal 560px (form kuis 720px). Satu-satunya elemen yang memakai bayangan, karena benar-benar melayang di atas halaman: `0 24px 48px rgb(6 82 92 / 0.18)`. Lapisan belakang `rgb(6 82 92 / 0.4)`. Tertutup dengan Escape dan tombol "Tutup"; fokus terkunci di dalam dan kembali ke tombol pembuka.

### 5.7 Tampilan nilai

Nilai ditulis sebagai angka DM Mono besar (`ink`) diikuti "/100" 16px `muted`. Contoh: **80**/100. Status ketuntasan ditulis di sebelahnya sebagai teks berwarna. Tanpa lingkaran progres, bintang, atau emoji.

---

## 6. Login (masalah 5)

Kartu kecil di tengah layar kosong dihapus. Penggantinya layout terbelah:

**Desktop (1024px ke atas), dua kolom penuh tinggi layar:**

- **Kiri, 7 dari 12 kolom, panel teal pekat** (`inverse`):
  - Atas: tanda dan nama "Science EduFun" dalam `inverse-ink`.
  - Tengah-bawah: H1 44px yang menamai kategori dan tempat: "E-learning MTs Persis 1 Bogor". Produk ini e-learning untuk semua mata pelajaran sekolah, bukan khusus IPA; "Science EduFun" hanya nama aplikasi.
  - Lead 18px `inverse-muted`: "Materi, tugas, kuis, dan nilai untuk kelas VII, VIII, dan IX."
  - Di bawahnya daftar terbuka empat baris (garis rambut `inverse-surface`), satu per role, berisi apa yang bisa dilakukan role itu menurut SRS. Contoh: "Siswa: membaca materi, mengumpulkan tugas, mengerjakan kuis, melihat nilai." Fakta, bukan slogan.
  - **Slot foto sekolah**: bila pemilik proyek memberi foto asli (gedung, kelas, atau laboratorium MTs Persis 1 Bogor), foto itu mengisi sepertiga atas panel, rasio 4:3, radius 12. Sampai foto itu ada, slot **tidak ditampilkan**. Tidak ada foto stok, ilustrasi, atau gambar buatan AI.
- **Kanan, 5 dari 12 kolom, latar `paper`**, form rata atas-tengah tanpa kotak:
  - H2 "Masuk".
  - Pilihan role sebagai **kontrol segmen** (satu baris empat pilihan: Siswa, Guru, Orang tua, Admin), radio group yang bisa dipakai dengan panah kiri-kanan. Segmen terpilih: latar `ink`, teks `paper`. Wadahnya pil `surface`.
  - Field email dan kata sandi dengan ikon di kiri. Kata sandi punya tombol ikon mata (tanpa teks) untuk menampilkan atau menyembunyikan, dan titik kata sandi ditampilkan 20px supaya jelas terlihat.
  - Tombol utama selebar form: "Masuk ke portal".
  - Pesan error di atas tombol, `danger`, kalimat jelas ("Email, kata sandi, atau role tidak cocok.").
  - Tombol bahasa di pojok kanan atas.

**Ponsel dan tablet (di bawah 1024px):** panel teal menjadi pita atas setinggi isinya (tanda, H1 32px, lead), tanpa daftar role. Form langsung di bawahnya dengan padding 20px. Layar pertama di 390px harus sudah memperlihatkan field email.

Alasan: halaman login adalah satu-satunya halaman yang dilihat orang di luar sekolah (penguji skripsi, orang tua baru). Ia harus langsung mengatakan ini portal apa, untuk sekolah mana, dan siapa memakainya.

---

## 7. Motif identitas: tanggal mono

Ciri aplikasi ini adalah **tanggal dalam DM Mono** yang berdiri tanpa kotak di kiri setiap baris tugas dan kuis: angka hari 28px di atas singkatan bulan 13px (`03` / `Des`), seperti cap tanggal di buku catatan laboratorium.

- Warna mengikuti keadaan: `ink` biasa, `due` untuk tenggat 2 hari atau kurang dan belum dikumpulkan, `danger` untuk lewat tenggat.
- Di sebelahnya selalu ada teks keadaan ("Sisa 2 hari", "Dikumpulkan 3 Des", "Lewat 1 hari"), jadi arti tidak hanya dari warna.
- Motif yang sama muncul dalam ukuran 56px di blok fokus siswa.

Alasan: masalah utama di skripsi adalah tugas dan tenggat yang tercecer di grup pesan. Tanggal adalah informasi terpenting, maka tanggal yang paling menonjol di setiap baris. Versi lama (kotak kalender bergaris) ikut menambah kotak; versi mono mempertahankan maknanya tanpa kotak.

---

## 8. Ikon

Lucide (`lucide-react`). Pemilik proyek meminta ikon ditambah supaya tampilan lebih mudah dipindai. Ukuran 20px, `strokeWidth={1.75}`, warna mengikuti teks (mustard hanya di atas teal).

Ikon dipakai di tempat berikut, satu makna per ikon dan sama di semua role:

| Tempat | Ikon |
|---|---|
| Menu sidebar | Beranda `House`, Materi `BookOpen`, Tugas `ClipboardList`, Kuis `ListChecks`, Nilai `BarChart3`, Kelas (admin) `School`, Mata pelajaran (admin) `Library` (rak buku: kumpulan mapel, beda dari `BookOpen` untuk satu materi), Akun pengguna (admin) `UsersRound` (sama dengan blok fokus admin yang mengarah ke halaman itu) |
| Judul blok fokus (mustard) | tugas berikutnya `ClipboardList`, kuis berikutnya `ListChecks`, semua beres `CircleCheck`, pengumpulan guru `ClipboardCheck`, admin `UsersRound` |
| Tombol buat (guru) | `Plus` di depan "Buat tugas", "Buat kuis", "Tambah materi" |
| Field login | `Mail` di field email, `LockKeyhole` di field kata sandi, tombol ikon `Eye` / `EyeOff` untuk menampilkan kata sandi |
| Daftar role di panel login (mustard) | Siswa `GraduationCap`, Guru `Presentation` |
| Fungsi | menu dan tutup, unduh file, buka isi materi di tab baru `ExternalLink` (dokumen, video, gambar), centang di "Sudah dikumpulkan", peringatan di pesan error, panah sebelumnya dan berikutnya di kuis |

Aturan:

- **Tidak** ada ikon di depan judul halaman, judul bagian, atau setiap baris daftar. Tanggal mono sudah menjadi penanda baris.
- Tanpa lingkaran atau kotak berwarna di belakang ikon.
- Tombol yang hanya berisi ikon wajib punya `aria-label` (tombol mata juga `aria-pressed`).
- Dilarang: Sparkles, Star, Wand, Zap, Gem, Bot, Rocket, dan ikon apa pun yang hanya hiasan.

---

## 9. Gerak dan aksesibilitas

### 9.1 Gerak (MOTION 1)

Angka dari `references/motion.md` taste-skill. Hanya `transform`, `opacity`, dan warna yang bergerak.

| Bagian | Gerak | Waktu |
|---|---|---|
| Tombol | Hover: isi satu langkah lebih gelap dan naik 1px. Tekan: turun 1px dan skala 0,985 | 150ms masuk, 120ms keluar, 90ms tekan |
| Link teks | Garis bawah tipis menebal menjadi garis `ink` | 150 / 120ms |
| Item sidebar | Hover: latar `paper`. Halaman aktif: isi mustard, diam | 150 / 120ms |
| Baris daftar yang bisa diklik | Latar berubah ke `surface` | 150 / 120ms |
| Kartu dengan link | Naik 2px, latar satu langkah lebih gelap | 180 / 120ms |
| Dialog dan menu ponsel | Muncul dengan pudar dan turun 6px | 200ms buka, 120ms tutup |

- Kurva: `cubic-bezier(.2,.8,.2,1)`. Tanpa pantulan.
- Hover hanya untuk pointer halus `(hover: hover) and (pointer: fine)`. Fokus keyboard menampilkan keadaan yang sama.
- Tidak ada fade-up, angka menghitung naik, parallax, atau animasi saat scroll.
- `prefers-reduced-motion: reduce`: semua gerak dimatikan, isi tetap lengkap.

### 9.2 Keyboard dan fokus

- Tab mengikuti urutan visual. Tautan "Lewati ke isi" adalah elemen pertama.
- Cincin fokus: `outline: 2px solid var(--color-ink); outline-offset: 3px`. Di blok teal dan panel login: `outline-color: var(--color-paper)`. Dilarang `outline: none` tanpa pengganti.
- Dialog dan menu tertutup dengan Escape dan mengembalikan fokus ke pembukanya.

### 9.3 Keadaan data (wajib di setiap tampilan data)

| Keadaan | Tampilan |
|---|---|
| Memuat | Kerangka berbentuk baris asli (garis rambut, balok `surface` untuk tanggal dan judul). Tanpa spinner di layar kosong |
| Kosong | Satu kalimat jelas dan, bila ada, satu aksi. Siswa: "Belum ada tugas untuk kelas VIII-A." Guru: "Belum ada tugas. Buat tugas pertama untuk kelas Anda." dengan tombol "Buat tugas". Tanpa ilustrasi |
| Error | Kalimat yang menyebut apa yang gagal ("Daftar tugas gagal dimuat.") dan tombol sekunder "Muat ulang" yang benar-benar memuat ulang |

### 9.4 Ponsel

- Tidak ada scroll horizontal di 320px.
- Target sentuh minimal 44x44px; baris daftar minimal 64px.
- Diuji di 360px, 390px, 768px, dan 1280px.

---

## 10. Teks UI

Kartu suara (dari `copy-voice.md` taste-skill):

```
Suara: jelas dan langsung, seperti wali kelas yang rapi
Orang: "Anda" untuk pengguna (sampai pemilik proyek memutuskan "kamu" untuk siswa, KT terbuka)
Kalimat: 6 sampai 14 kata; judul adalah kata benda
Humor: tidak ada
Kata rumah: tugas, kuis, materi, nilai, tenggat, kumpulkan, kelas; kata yang sama setiap kali
Jangan: kata pujian untuk diri sendiri, kata promosi, tanda seru, emoji
```

- Semua teks UI masuk ke `src/lib/dictionaries/id.ts` dan `en.ts`. Bahasa utama Indonesia.
- Judul menamai isi ("Tugas minggu ini", "Nilai kuis"), bukan slogan ("Ayo belajar!").
- Tombol adalah kata kerja dan objek (bagian 5.4).
- Lead di kepala halaman berisi fakta dari data, bukan kalimat penyemangat.
- Tanpa tanda pisah panjang, tanpa tanda seru, tanpa kata "canggih", "revolusioner", "seamless", "mudah dan cepat".
- Tidak ada testimoni, statistik, atau klaim yang tidak berasal dari data nyata.

---

## 11. Token untuk Tailwind CSS v4

Ganti isi token di `src/app/globals.css`:

```css
@import "tailwindcss";

@theme {
  --font-sans: var(--font-urbanist), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-dm-mono), ui-monospace, monospace;

  --color-paper: #f7f9f8;
  --color-surface: #ebf0ee;
  --color-surface-strong: #e5ece9;
  --color-ink: #06525c;
  --color-muted: #2f737d;
  --color-action: #06525c;
  --color-action-hover: #04434b;
  --color-inverse: #06525c;
  --color-inverse-surface: #205d66;
  --color-inverse-ink: #f7f9f8;
  --color-inverse-muted: #c1d0d2;
  --color-rule: #d3dedb;
  --color-control: #7a9396;
  --color-secondary: #e8b030;
  --color-secondary-hover: #f0be4a;
  --color-secondary-ink: #7a5600;
  --color-secondary-tint: #fbf1d6;
  --color-due: #7a5600;
  --color-danger: #b42318;

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 20px;

  --ease-ui: cubic-bezier(.2, .8, .2, 1);
}

body {
  background: var(--color-paper);
  color: var(--color-ink);
  font-family: var(--font-sans);
  font-size: 16px;
  line-height: 26px;
}

h1, h2, h3 { font-weight: 500; letter-spacing: -0.03em; }

:focus-visible {
  outline: 2px solid var(--color-ink);
  outline-offset: 3px;
}
.on-inverse :focus-visible { outline-color: var(--color-paper); }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition-duration: 0ms !important;
    animation-duration: 0ms !important;
  }
}
```

`--color-surface-strong` adalah langkah hover untuk kartu yang sudah berlatar `surface`. `ink` di atasnya 7,4:1 dan `muted` 4,52:1 (dihitung).

Di `src/app/layout.tsx`:

```tsx
import { Urbanist, DM_Mono } from "next/font/google"

const urbanist = Urbanist({ subsets: ["latin"], variable: "--font-urbanist", display: "swap" })
const dmMono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-dm-mono", display: "swap" })

// <html lang="id" className={`${urbanist.variable} ${dmMono.variable}`}>
```

Favicon (`src/app/icon.svg`): huruf "S" Urbanist 500 warna `paper` di kotak `ink` radius 8. Ini tanda sementara sampai sekolah memberi logo resmi.

---

## 12. Daftar periksa sebelum UI dianggap selesai

- [ ] Sidebar terang 248px dan header 64px dengan garis rambut; item aktif berisi mustard; laci di bawah 1024px.
- [ ] Setiap halaman: H1 besar, lead berisi fakta, paling banyak satu tombol utama terisi.
- [ ] Setiap Beranda punya tepat satu blok fokus teal dengan isi dari data nyata.
- [ ] Daftar berupa baris terbuka dengan garis rambut, dikelompokkan menurut keadaan. Tidak ada kartu bergaris.
- [ ] Paling banyak dua kotak bersarang; kartu tanpa garis tepi.
- [ ] Tanggal mono di setiap baris tugas dan kuis, dengan teks keadaan di sebelahnya.
- [ ] Hanya warna dari bagian 2; mustard paling banyak tiga tempat per layar; `due` hanya untuk "perlu dikerjakan sekarang".
- [ ] Login terbelah: panel teal dengan H1 dan fakta role, form tanpa kotak, kontrol segmen role.
- [ ] Semua tampilan data punya keadaan memuat, kosong, dan error.
- [ ] Semua link dan tombol punya tujuan nyata; menu hanya berisi halaman yang ada.
- [ ] Bisa dipakai penuh dengan keyboard, cincin fokus terlihat di latar terang dan teal.
- [ ] Tidak ada scroll horizontal di 320px; target sentuh minimal 44px.
- [ ] Tidak ada gradient, emoji, tanda pisah panjang, tanda seru, ungu, atau label kapsul.
- [ ] Semua teks UI ada di kamus `id.ts` dan `en.ts`.
