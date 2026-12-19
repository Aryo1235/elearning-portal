# DESIGN.md

Arahan desain EduFun Portal. Semua pekerjaan UI wajib mengikuti file ini (lihat `AGENTS.md` Aturan 5).

Versi ini adalah arah **"Teal Segar"**, dipilih pemilik proyek dari empat arah referensi (A Teal Segar, B Buku Tulis, C Malam Fokus, D Warna Mapel). Versi sebelumnya (daftar terbuka tanpa kotak, tanggal DM Mono, tanpa ikon di baris) dinilai pemilik proyek terlalu monoton dan kurang ikon.

Dua alat dipakai saat bekerja, bukan diaudit belakangan:

- **taste-skill** (`design-taste-frontend` 2.5.1): sumber palet, huruf, dan aturan teks.
- **antislop**: filter. Setiap keputusan di file ini punya alasan satu baris.

---

## 1. Keputusan pemilik proyek

| Aspek | Keputusan |
|---|---|
| Arah | A. Teal Segar: kertas terang, kartu putih bergaris tipis, petak ikon berwarna lembut |
| Palet | `teal-on-paper` (taste-skill) dengan sekunder mustard `#E8B030` |
| Kerangka | Sidebar putih di kiri **dan header di atas isi**. Pemilik proyek meminta header tetap ada |
| Huruf | Urbanist saja, untuk teks dan angka. DM Mono dihapus |
| Tema | Terang saja, tanpa mode gelap |
| Radius | 8 (label status, input kecil), 10 sampai 12 (tombol, petak ikon, input), 14 sampai 18 (kartu), 20 (blok fokus, dialog) |
| Tombol | Kotak radius 12, tebal 700. Bukan pil |
| Tanda | Inisial "E" mustard di kotak teal, sampai sekolah memberi logo resmi |
| Ikon | Lucide di dalam petak berwarna (bagian 8), ikon mapel dari nama mapel |
| Mode antislop | Diterapkan saat bekerja |

Keluhan pemilik proyek yang harus terjawab:

1. **Kurang ikon.** Halaman sulit dipindai karena hanya teks.
2. **Monoton.** Semua halaman terasa sama datar: daftar polos di atas latar polos.
3. **Alur kurang jelas.** Pengguna harus langsung tahu apa yang harus dikerjakan (keluhan lama, tetap berlaku).
4. **Jangan terasa buatan AI.** Tanpa gradient, emoji, glow, atau hiasan tanpa arti.

**Dial: ENERGY 2 / RHYTHM 2 / MOTION 1**

- ENERGY 2: judul tebal 800, satu blok teal per Beranda, kartu angka ringkasan, dan petak ikon berwarna. Tetap aplikasi kerja, bukan halaman promosi.
- RHYTHM 2: pola halaman sama (kepala halaman, isi berkelompok), dengan Beranda sebagai pemecah ritme (blok fokus dan kolom angka, lalu dua kolom).
- MOTION 1: hanya hover, tekan, fokus, dan buka-tutup. Tanpa animasi masuk atau scroll.

**Design Read:** aplikasi e-learning sekolah (dashboard per role) untuk siswa kelas VII sampai IX, guru, admin, dan orang tua, dengan bahasa visual kertas terang, kartu putih, dan petak ikon teal-mustard, dial ENERGY 2 / RHYTHM 2 / MOTION 1.

### 1.1 Bagian taste-skill yang tidak dipakai

taste-skill ditulis untuk situs perusahaan. Aplikasi ini dipakai setiap hari, jadi bagian berikut **tidak** berlaku: satu section per layar, undian hero dan "moment", efek shader dan WebGL, foto stok, animasi masuk di setiap halaman, dan skrip pemeriksa halaman pemasaran (`gate.mjs`, `consistency.mjs`). Pengujian mengikuti `AGENTS.md` Aturan 2.

---

## 2. Warna

### 2.1 Palet inti (teal di atas kertas)

| Token | Hex | Dipakai untuk | Kontras |
|---|---|---|---|
| `paper` | `#F7F9F8` | Latar halaman dan header | |
| `card` | `#FFFFFF` | Kartu daftar, kartu angka, sidebar, dialog, input | |
| `surface` | `#EBF0EE` | Kerangka memuat, label status abu, hover tombol sekunder | |
| `ink` | `#06525C` | Teks isi dan judul, tombol utama, link | 8,86 di `card`, 8,38 di `paper`, 7,53 di `ink-tint` |
| `muted` | `#2F737D` | Hanya meta dan label (mapel, kelas, tanggal kecil) | 5,43 di `card`, 5,13 di `paper`, 4,61 di `ink-tint` |
| `action-hover` | `#04434B` | Hover tombol utama | |
| `inverse` | `#06525C` | Blok fokus dan panel login | |
| `inverse-ink` | `#F7F9F8` | Teks di blok teal | 8,38 |
| `inverse-muted` | `#C1D0D2` | Keterangan di blok teal | 5,58 |
| `inverse-chip` | `#0B6570` | Label kecil di blok teal, petak ikon di panel login | Teks `secondary-tint` 6,00 |
| `inverse-decor` | `#0D6772` | Ikon besar samar di pojok blok teal (bagian 7) | 1,35, sengaja samar dan `aria-hidden` |

Alasan: teal tua tidak jatuh ke biru-ungu khas AI, dan satu warna tinta untuk teks dan aksi membuat layar tenang sehingga blok teal dan mustard langsung terlihat.

### 2.2 Warna lembut untuk petak dan label (keluhan 1 dan 2)

Arah Teal Segar memakai warna **lembut** di belakang ikon dan status. Warna lembut selalu membawa arti, bukan hiasan.

| Token | Hex | Arti | Teks di atasnya |
|---|---|---|---|
| `ink-tint` | `#E3EFED` | Informasi biasa: materi, kuis, item menu aktif | `ink` 7,53 |
| `ink-fill` | `#C6E0DC` | Isi bentuk ikon duotone teal | Dekoratif |
| `secondary-tint` | `#FBF1D6` | Perlu dikerjakan: tugas, nilai, tenggat dekat | `secondary-ink` 5,91, `ink` 7,87 |
| `secondary-fill` | `#F4D77E` | Isi bentuk ikon duotone mustard | Dekoratif |
| `danger-tint` | `#FDE7E4` | Lewat tenggat, gagal, belum tuntas | `danger` 5,55 |

### 2.3 Mustard

| Token | Hex | Dipakai untuk |
|---|---|---|
| `secondary` | `#E8B030` | Tombol di blok teal, angka besar di blok teal (40px ke atas, 4,51), ikon di label blok teal, tanda "E" di panel login |
| `secondary-hover` | `#F0BE4A` | Hover tombol mustard |
| `secondary-ink` / `due` | `#7A5600` | Teks dan ikon "perlu dikerjakan sekarang" di atas kertas atau `secondary-tint` |

Aturan: mustard terang hanya di atas teal. Di atas kertas, keluarga mustard muncul sebagai `secondary-tint` dengan teks `secondary-ink`. Tombol utama di luar blok teal tetap teal.

### 2.4 Garis

| Token | Hex | Dipakai untuk |
|---|---|---|
| `line` | `#E1E8E6` | Tepi kartu, tepi sidebar, bawah header, pemisah baris di dalam kartu. Dekoratif (1,24 di putih) |
| `rule` | `#D3DEDB` | Garis bawah link teks saat diam |
| `control` | `#7A9396` | Batas input, select, checkbox, tombol sekunder (3,08 di `paper`, memenuhi 3:1) |

Kartu memakai `line` yang sangat tipis. Batas kartu boleh samar karena kartu juga dibedakan oleh latar putih di atas kertas; batas kontrol form tetap `control` karena wajib 3:1.

### 2.5 Warna status

Status ditulis sebagai **label teks dengan latar lembut** (bagian 5.4), selalu dengan kata yang jelas, jadi arti tidak hanya dari warna.

| Status | Warna | Contoh |
|---|---|---|
| Selesai, tuntas, informasi | `ink` di `ink-tint` | "Sudah dikumpulkan", "Tuntas" |
| Perlu dikerjakan, tenggat 2 hari atau kurang, belum dinilai | `due` di `secondary-tint` | "Sisa 2 hari", "Belum dinilai" |
| Terlambat, gagal | `danger` di `danger-tint` | "Lewat 1 hari", "Belum tuntas" |
| Netral | `ink` di `surface` | "Draf", "Nonaktif" |

### 2.6 Yang dilarang

- Gradient, glow, latar berpola, blur di navigasi.
- Ungu dan lavender dalam bentuk apa pun.
- Warna di luar bagian 2. Warna baru (misalnya untuk grafik) ditambahkan ke file ini dulu beserta alasannya.
- Warna per mata pelajaran. Mapel dibedakan oleh ikon (bagian 8.2), bukan warna, supaya palet tetap dua warna.
- Mode gelap, `prefers-color-scheme: dark`, kelas `dark:`.
- Label status berbentuk kapsul penuh dengan titik dan huruf besar.

---

## 3. Tipografi

**Urbanist** untuk semua teks dan angka, dimuat lewat `next/font/google` dengan bobot 400 sampai 800. Angka memakai `tabular-nums` supaya sejajar.

Alasan: Urbanist geometris dan ramah untuk siswa tanpa terlihat kekanak-kanakan; di bobot 800 judul terasa tegas. DM Mono dihapus karena angka nol bergaris miring terasa seperti terminal, bukan sekolah.

| Peran | Ukuran / tinggi baris (desktop, ponsel) | Tebal |
|---|---|---|
| Judul halaman (H1) | 38 / 44, ponsel 30 / 36 | 800, tracking -0.01em |
| Angka fokus (blok teal) | 56 / 56, ponsel 40 / 40 | 800 |
| Judul bagian (H2) | 22 / 28, ponsel 20 / 26 | 800 |
| Judul di blok fokus | 28 / 34, ponsel 24 / 30 | 800 |
| Angka kartu ringkasan | 28 / 32 | 800 |
| Judul baris (H3) | 17 / 24, ponsel 16 / 24 | 700 |
| Lead di bawah H1 | 18 / 28, ponsel 16 / 26 | 400 |
| Teks isi | 16 / 26 | 400 |
| Meta baris | 14 / 22 | 400 |
| Label status, label field | 13 / 18 | 700 |

Aturan:

- Teks isi minimal 16px. Hanya meta (14) dan label (13) yang lebih kecil.
- Huruf kalimat di semua judul dan tombol ("Tugas minggu ini"). Tidak ada huruf besar semua.
- `muted` hanya untuk label dan meta. Kalimat yang harus dibaca selalu `ink`.

---

## 4. Tata letak

### 4.1 Kerangka: sidebar putih dan header

- **Sidebar (1024px ke atas):** lebar 260px, menempel di kiri, latar `card`, garis `line` di kanan.
  - Atas: tanda "E" dan "EduFun" setinggi 64px, sejajar dengan header.
  - Tengah: item halaman tinggi 48px, radius 12, berisi petak ikon kecil (36px, duotone) dan label 16px. Hanya halaman yang sudah ada.
  - Warna petak: mustard (`due`) untuk Tugas, Nilai, dan Mata pelajaran (admin), yaitu hasil kerja; teal untuk yang lain. Ini memberi irama dua warna tanpa menambah warna.
  - Item aktif: latar `ink-tint`, teks tebal, petak berubah `solid` (teal pekat, ikon `secondary-tint`), `aria-current="page"`.
  - Bawah: kartu pengguna di latar `paper` (inisial, nama, role) dengan tombol ikon "Keluar" (`aria-label`).
- **Header (tetap ada):** tinggi 64px, latar `paper`, garis `line` di bawah, `position: sticky`. Tanpa bayangan, tanpa blur.
  - Kiri: tombol "Menu" (di bawah 1024px) dan **chip tanggal hari ini** (ikon kalender, "Jumat, 19 Desember"), disembunyikan di bawah 640px.
  - Kanan: tombol bahasa (ID / EN) dan tombol akun berupa inisial (lingkaran `secondary-tint`) yang membuka menu nama, role, dan "Keluar".
  - Alasan chip tanggal: aplikasi ini berputar di sekitar tenggat, jadi hari ini selalu terlihat untuk membandingkan.
- **Di bawah 1024px:** sidebar menjadi laci dari kiri (280px, latar `card`) yang dibuka tombol "Menu" (`aria-expanded`). Laci tertutup dengan tombol tutup, Escape, klik di luar, atau memilih halaman; fokus terkunci di dalam.

### 4.2 Lebar dan tepi

Isi selebar maksimal 1120px dengan tepi 40px desktop, 24px tablet, 20px ponsel. Header memakai lebar yang sama dengan isi.

### 4.3 Pola halaman

1. **Kepala halaman:** H1 dan satu kalimat lead berisi fakta dari data. Satu tombol utama di kanan bila role itu membuat sesuatu (guru: "Buat tugas").
2. **Beranda saja:** baris fokus (bagian 5.2), lalu dua kolom (kiri 3/5 daftar kerja, kanan 2/5 nilai terbaru) yang turun menjadi satu kolom di bawah 1024px.
3. **Halaman daftar:** kelompok menurut keadaan, masing-masing dengan judul bagian (H2) dan satu kartu daftar. Kelompok kosong tidak ditampilkan.

### 4.4 Jarak

Skala 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. Di dalam kartu rapat (baris 16 atas-bawah), antar kelompok lapang (40 sampai 48). Whitespace yang memisahkan kelompok, bukan kotak tambahan.

---

## 5. Komponen

### 5.1 Kartu daftar (keluhan 2 dan 3)

Satu resep untuk semua daftar (tugas, kuis, materi, pengumpulan, akun, mapel):

- Kartu `card`, garis `line` 1px, radius 18, tanpa bayangan. Baris dipisah garis `line` di dalam kartu.
- Susunan baris: **penanda kiri** (petak tanggal, petak ikon, lingkaran nilai, atau avatar inisial) | judul H3 dan meta 14px `muted` | status dan aksi di kanan. Di ponsel status dan aksi turun ke bawah judul.
- Meta berisi ikon mapel dan nama mapel (bagian 8.2), lalu kelas atau guru, dipisah titik tengah.
- Bila seluruh baris adalah link: hover latar `paper`, judul bergaris bawah. Baris minimal 64px.
- Paling banyak dua kotak bersarang (halaman > kartu). Tidak ada kartu di dalam kartu.

Alasan: kartu putih di atas kertas memberi bentuk yang jelas pada tiap kelompok (menjawab "monoton") tanpa kembali ke kartu bergaris di dalam kartu bergaris.

Tabel (rekap nilai, pengumpulan kuis) memakai kartu yang sama: kepala kolom di latar `paper` 13px tebal, sel 16px padding, kolom nama menempel di kiri saat tabel di-scroll mendatar di ponsel.

### 5.2 Baris fokus di Beranda (keluhan 3)

Setiap Beranda dibuka oleh **blok fokus** (dua pertiga lebar) dan **kolom kartu angka** (sepertiga) di sampingnya. Di bawah 1024px kartu angka turun ke bawah blok.

**Blok fokus:** latar `inverse`, radius 20, padding 28. Isinya satu hal terpenting untuk role itu dan paling banyak satu tombol mustard.

- Label blok berupa chip kecil `inverse-chip` dengan ikon mustard ("Tugas berikutnya, sisa 2 hari").
- Judul 28px 800, lalu fakta pendek berikon (mapel, guru, tenggat; untuk kuis: jumlah soal dan batas waktu).
- Angka besar (tanggal, jumlah) di kiri judul, warna mustard.
- Ikon jenis isi digambar besar dan samar di pojok kanan bawah (bagian 7).
- Bila tidak ada yang perlu dikerjakan, blok tetap tampil dengan kalimat jujur dan tanpa tombol.

| Role | Isi blok | Kartu angka |
|---|---|---|
| Siswa | Tugas atau kuis dengan tenggat terdekat | Tugas belum dikumpulkan, kuis belum dikerjakan, rata-rata nilai |
| Guru | Pengumpulan yang belum dinilai | Tugas aktif, belum dinilai, total pengumpulan |
| Orang tua | Tugas anak yang belum dikumpulkan | Materi terbit, kuis dikerjakan dari total, rata-rata nilai |
| Admin | Jumlah akun per role | Kelas, mata pelajaran (dengan catatan jumlah nonaktif) |

**Kartu angka:** kartu `card` radius 16 dengan petak ikon besar duotone, angka 28px 800, dan label 14px. Bila angka itu punya halaman asal, seluruh kartu menjadi link ke sana dan naik 2px saat hover. Angka selalu dihitung dari data nyata; bila data kosong, angkanya 0 atau "-", tidak pernah karangan.

### 5.3 Petak tanggal

Penanda kiri baris tugas dan kuis: petak 52px radius 12, angka hari 20px 800 di atas singkatan bulan 12px. Latar mengikuti keadaan: `ink-tint` biasa, `secondary-tint` untuk tenggat 2 hari atau kurang dan belum dikumpulkan, `danger-tint` untuk lewat tenggat. Teks keadaan di samping ("Sisa 2 hari") selalu ada.

### 5.4 Label status

Label teks 13px 700, radius 8, padding 4 x 10, latar lembut sesuai bagian 2.5. Bukan pil penuh, tanpa titik, tanpa huruf besar semua. Hanya untuk status nyata dari data.

### 5.5 Nilai

- **Lingkaran nilai** (penanda kiri baris nilai): lingkaran 52px bergaris 4px, `ink` bila tuntas dan `danger` bila belum, berisi angka 800. Garisnya penuh, bukan progres parsial, jadi tidak menipu sebagai persentase.
- Di sebelahnya teks "Tuntas" atau "Belum tuntas" (bagian 2.5), jadi arti tidak hanya dari warna.
- Angka nilai di halaman detail: angka besar 800 diikuti "/100" 16px `muted`.

### 5.6 Avatar inisial

Daftar orang (akun pengguna, siswa yang belum mengumpulkan, siswa yang sedang mengerjakan kuis) memakai lingkaran 44px `ink-tint` berisi inisial. Inisial diambil dari nama tanpa gelar ("Siti Aminah, S.Pd." menjadi "SA"). Tidak ada foto profil karangan (antislop R-23).

### 5.7 Tombol

| Varian | Tampilan | Dipakai untuk |
|---|---|---|
| Utama | Latar `ink`, teks `paper`, hover `action-hover` | Paling banyak satu per layar |
| Mustard (`inverse`) | Latar `secondary`, teks `ink` | Hanya di blok teal |
| Sekunder | Latar `card`, garis `control`, teks `ink` | "Batal", "Unduh materi" |
| Bahaya | Latar `card`, garis dan teks `danger`, hover `danger-tint` | "Hapus", selalu lewat dialog konfirmasi |
| Link teks | Teks `ink` 700 bergaris bawah tipis | Aksi kecil di baris |

- Radius 12, tebal 700, tinggi 44px (kecil 40px), label 15px.
- Label selalu kata kerja dan objek ("Kumpulkan tugas"). Dilarang "Mulai", "Selengkapnya", "Klik di sini".
- Tanpa panah hiasan. Panah hanya untuk soal sebelumnya dan berikutnya di kuis.
- Saat memproses: nonaktif, label berubah ("Menyimpan..."), lebar tetap.

### 5.8 Form dan pencarian

- Label 13px 700 di atas field. Placeholder bukan label. Field wajib ditandai "(wajib)".
- Input: tinggi 48px, latar `card`, garis `control`, radius 10, teks 16px. Fokus: cincin `ink`.
- Kolom pencarian diawali ikon `Search` di dalam field.
- Error di bawah field, 14px `danger`, kalimat yang menjelaskan cara memperbaiki, dengan `aria-invalid`.
- Form pendek dibuka di dialog.

### 5.9 Kontrol segmen

Pilihan seperti role di login dan filter halaman: wadah `card` bergaris `line` radius 14, item radius 10 tebal. Item terpilih latar `ink` teks `paper`; hover item lain `ink-tint`.

### 5.10 Dialog dan menu

Latar `card`, radius 20, padding 28, judul 800. Satu-satunya elemen dengan bayangan (`0 24px 48px rgb(6 82 92 / 0.18)`), karena benar-benar melayang. Lapisan belakang teal 40%. Tertutup dengan Escape dan tombol "Tutup"; fokus terkunci dan kembali ke pembukanya.

### 5.11 Kuis

Pilihan jawaban berupa kartu bergaris `line` dengan petak huruf (A, B, C, D) 36px di kiri. Terpilih: garis `ink`, latar `ink-tint`, petak huruf `ink` pekat. Radio asli tetap ada untuk keyboard dan pembaca layar. Waktu tersisa tampil sebagai chip dengan ikon jam.

---

## 6. Login

Layout terbelah, form tanpa kotak:

- **Kiri (desktop), panel teal:** tanda "E" mustard dan "EduFun", H1 "E-learning sekolah" 48px 800, lead tentang kelas VII, VIII, IX, dan daftar fakta per role (Siswa, Guru) dengan petak ikon `inverse-chip`. Ikon topi wisuda besar samar di pojok sebagai motif (bagian 7).
- **Kanan, form:** "Masuk", kontrol segmen role (Siswa, Guru, Orang tua, Admin), email dan kata sandi berikon, tombol mata untuk kata sandi, tombol "Masuk ke portal", tombol bahasa di pojok.
- **Ponsel:** panel teal menjadi pita atas tanpa daftar role dan tanpa ikon samar; field email sudah terlihat di layar pertama 390px.
- Tidak ada foto stok atau ilustrasi. Slot foto sekolah hanya muncul bila pemilik proyek memberi foto asli.

---

## 7. Motif identitas

Dua hal yang berulang dan membuat aplikasi ini terasa miliknya sendiri:

1. **Petak ikon dua warna.** Teal untuk informasi, mustard untuk hal yang harus dikerjakan, merah lembut untuk yang terlambat. Arti warna sama di menu, kartu angka, petak tanggal, dan label status, jadi pengguna belajar sekali.
2. **Ikon besar samar di blok teal.** Ikon jenis isi (tugas, kuis, pengumpulan, topi wisuda di login) digambar 208px dengan warna `inverse-decor` yang hanya sedikit lebih terang dari latar. Ia menandai jenis isi tanpa menambah warna atau teks. Selalu `aria-hidden`, tidak pernah di belakang teks yang perlu dibaca (teks tetap di atas latar `inverse` dengan kontras penuh).

---

## 8. Ikon

Lucide (`lucide-react`), garis 1.9. Ikon hampir selalu berada di **petak berwarna** (bagian 2.2), dengan bentuk tertutup diisi warna sedikit lebih tua (duotone) di menu dan kartu angka. Alasan: pemilik proyek meminta lebih banyak ikon; petak berwarna membuat ikon menjadi penanda arti, bukan hiasan garis tipis.

### 8.1 Ikon tetap

| Tempat | Ikon |
|---|---|
| Menu | Beranda `House`, Materi `BookOpen`, Tugas `ClipboardList`, Kuis `ListChecks`, Nilai `BarChart3`, Kelas `School`, Mata pelajaran `Library`, Akun pengguna `UsersRound` |
| Header | Tanggal hari ini `CalendarDays`, Menu `Menu`, Keluar `LogOut` |
| Blok fokus | Tugas `ClipboardList`, kuis `ListChecks`, semua beres `CircleCheck`, pengumpulan guru `ClipboardCheck`, admin `UsersRound` |
| Fakta di blok fokus | Mapel (ikon mapel, 8.2), guru `UserRound`, tenggat `CalendarDays`, jumlah soal `HelpCircle`, batas waktu `Clock` |
| Login | Siswa `GraduationCap`, Guru `Presentation`, Orang tua `UsersRound`, Admin `School`, email `Mail`, kata sandi `LockKeyhole`, `Eye` / `EyeOff` |
| Keadaan | Kosong `Inbox`, error `TriangleAlert`, pencarian `Search` |
| Fungsi | Tambah `Plus`, unduh, buka di tab baru `ExternalLink`, panah soal kuis |

### 8.2 Ikon mata pelajaran

Mapel dibuat admin dengan nama bebas, jadi ikonnya dipilih dari kata kunci nama (`src/lib/subject-icon.ts`):

| Kata kunci | Ikon |
|---|---|
| IPA, sains, kimia, biologi | `FlaskConical` |
| Fisika | `Atom` |
| Matematika | `Calculator` |
| Bahasa Inggris, Arab, Jepang, Mandarin | `Globe` |
| Bahasa (lain) | `Languages` |
| IPS, sejarah, geografi, ekonomi | `Landmark` |
| PKn, PPKn, Pancasila | `Scale` |
| Agama, PAI, fikih, akidah, Quran, hadis | `HandHeart` |
| PJOK, olahraga | `Dumbbell` |
| Seni, budaya, prakarya | `Palette` |
| Informatika, TIK | `Laptop` |
| Tidak dikenali | `BookOpen` |

Ikon mapel muncul di meta baris (kecil, warna `muted`), di judul kelompok per mapel (halaman Materi dan Nilai), dan sebagai penanda kiri di halaman Mata pelajaran admin. Nama yang tidak dikenali memakai buku, jadi ikon tidak pernah menebak arti yang salah.

### 8.3 Aturan

- Satu makna per ikon, sama di semua role.
- Tombol yang hanya berisi ikon wajib punya `aria-label`. Ikon di samping teks `aria-hidden`.
- Dilarang: Sparkles, Star, Wand, Zap, Gem, Bot, Rocket, dan ikon yang hanya hiasan.
- Tidak ada ikon di depan judul halaman (H1). Judul bagian boleh berikon hanya bila ikon itu ikon mapel.

---

## 9. Gerak dan aksesibilitas

### 9.1 Gerak (MOTION 1)

| Bagian | Gerak | Waktu |
|---|---|---|
| Tombol | Hover naik 1px; tekan turun 1px dan skala 0,985 | 150ms, tekan 90ms |
| Link teks | Garis bawah dari `rule` menjadi warna teks | 150ms |
| Baris dan item menu | Latar berubah | 150ms |
| Kartu angka dengan link | Naik 2px, latar satu langkah lebih gelap | 180ms |
| Dialog, menu akun, laci | Pudar dan turun 6px | 200ms |

Kurva `cubic-bezier(.2,.8,.2,1)`, tanpa pantulan. Hover hanya untuk pointer halus. `prefers-reduced-motion: reduce` mematikan semua gerak.

### 9.2 Keyboard dan fokus

- Tautan "Lewati ke isi" adalah elemen pertama. Tab mengikuti urutan visual.
- Cincin fokus `2px solid ink`, offset 3px; di blok teal dan panel login memakai warna `paper`. Dilarang `outline: none` tanpa pengganti.
- Dialog, menu akun, dan laci tertutup dengan Escape dan mengembalikan fokus.

### 9.3 Keadaan data (wajib di setiap tampilan data)

| Keadaan | Tampilan |
|---|---|
| Memuat | Kerangka berbentuk kartu daftar asli: petak 52px dan balok `surface` untuk judul dan meta |
| Kosong | Kartu dengan petak ikon `Inbox`, satu kalimat jelas, dan bila ada satu aksi ("Buat tugas") |
| Error | Kartu dengan petak `TriangleAlert` merah lembut, kalimat yang menyebut apa yang gagal, dan tombol "Muat ulang" |

### 9.4 Ponsel

- Tidak ada scroll horizontal di 320px (tabel lebar scroll di wadahnya sendiri).
- Target sentuh minimal 44x44px; baris daftar minimal 64px.
- Diuji di 360px, 390px, 768px, dan 1366px.

---

## 10. Teks UI

```
Suara: jelas dan langsung, seperti wali kelas yang rapi
Orang: "Anda" untuk pengguna
Kalimat: 6 sampai 14 kata; judul adalah kata benda
Kata rumah: tugas, kuis, materi, nilai, tenggat, kumpulkan, kelas; kata yang sama setiap kali
Jangan: kata promosi, tanda seru, emoji, tanda pisah panjang
```

- Semua teks UI masuk ke `src/lib/dictionaries/id.ts` dan `en.ts`.
- Lead di kepala halaman berisi fakta dari data, bukan kalimat penyemangat.
- Tidak ada testimoni, statistik, atau klaim yang tidak berasal dari data nyata.
- Nama sekolah tidak ditulis di mana pun sampai ditetapkan. Nama aplikasi "EduFun".

---

## 11. Token Tailwind CSS v4

Sumber kebenaran adalah blok `@theme` di `src/app/globals.css`. Ringkasan:

```css
@theme {
  --font-sans: var(--font-urbanist), ui-sans-serif, system-ui, sans-serif;

  --color-paper: #f7f9f8;
  --color-card: #ffffff;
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
  --color-inverse-chip: #0b6570;
  --color-inverse-decor: #0d6772;
  --color-line: #e1e8e6;
  --color-rule: #d3dedb;
  --color-control: #7a9396;
  --color-ink-tint: #e3efed;
  --color-ink-fill: #c6e0dc;
  --color-secondary: #e8b030;
  --color-secondary-hover: #f0be4a;
  --color-secondary-ink: #7a5600;
  --color-secondary-tint: #fbf1d6;
  --color-secondary-fill: #f4d77e;
  --color-due: #7a5600;
  --color-danger: #b42318;
  --color-danger-tint: #fde7e4;

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 20px;
  --radius-card: 18px;
}

h1, h2 { font-weight: 800; letter-spacing: -0.01em; }
h3 { font-weight: 700; }
```

Huruf di `src/app/layout.tsx`: `Urbanist({ subsets: ['latin'], weight: ['400','500','600','700','800'], variable: '--font-urbanist' })`.

Komponen bersama yang wajib dipakai, bukan ditulis ulang per halaman:

| Komponen | Berkas |
|---|---|
| `IconTile` | `src/components/ui/icon-tile.tsx` |
| `RowList`, `Row`, `listCardClass` | `src/components/ui/rows.tsx` |
| `StatusText` | `src/components/ui/status.tsx` |
| `MonoDate` (petak tanggal) | `src/components/ui/mono-date.tsx` |
| `FocusBlock`, `FocusRow`, `StatTile`, `FocusFacts` | `src/components/focus-block.tsx` |
| `GradeRing`, `PassLabel` | `src/components/grade-score.tsx` |
| `SubjectLabel`, `subjectIcon` | `src/components/subject-label.tsx`, `src/lib/subject-icon.ts` |
| `PersonAvatar` | `src/components/ui/person-avatar.tsx` |
| `ListSkeleton`, `EmptyState`, `ErrorState` | `src/components/ui/states.tsx` |

---

## 12. Daftar periksa sebelum UI dianggap selesai

- [ ] Sidebar putih 260px dengan petak ikon, header 64px dengan chip tanggal; laci di bawah 1024px.
- [ ] Setiap halaman: H1 800, lead berisi fakta, paling banyak satu tombol utama.
- [ ] Setiap Beranda: blok fokus teal dan kartu angka dari data nyata, lalu dua kolom.
- [ ] Daftar di kartu putih bergaris tipis radius 18, dikelompokkan menurut keadaan, dengan penanda kiri di setiap baris.
- [ ] Warna lembut hanya dengan arti di bagian 2.2 dan 2.5; mustard terang hanya di atas teal.
- [ ] Ikon mapel dari `subjectIcon`, bukan dipilih manual per halaman.
- [ ] Semua tampilan data punya keadaan memuat, kosong, dan error.
- [ ] Semua link dan tombol punya tujuan nyata; menu hanya berisi halaman yang ada.
- [ ] Bisa dipakai penuh dengan keyboard, cincin fokus terlihat di latar terang dan teal.
- [ ] Tidak ada scroll horizontal di 320px; target sentuh minimal 44px.
- [ ] Tidak ada gradient, emoji, tanda pisah panjang, tanda seru, ungu, atau glow.
- [ ] Semua teks UI ada di kamus `id.ts` dan `en.ts`.
