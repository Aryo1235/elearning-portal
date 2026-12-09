# DESIGN.md

Arahan desain Science EduFun Portal. Semua pekerjaan UI wajib mengikuti file ini (lihat `AGENTS.md` Aturan 5). Pilihan di bagian 1 adalah keputusan pemilik proyek; nilai teknis (hex, ukuran, jarak) diturunkan dari keputusan itu dan boleh diubah pemilik proyek.

Filter anti-AI-slop (`antislop`) dipakai **saat bekerja**: aturannya diterapkan ketika kode UI ditulis, bukan diaudit belakangan.

---

## 1. Keputusan pemilik proyek

| Aspek | Keputusan |
|---|---|
| Karakter | Tenang dan rapi |
| Palet | Biru tua sebagai warna utama, oranye sebagai aksen |
| Huruf | Plus Jakarta Sans |
| Tema | Terang saja, tanpa mode gelap |
| Logo | Teks nama "Science EduFun" (wordmark), tanpa simbol |
| Ikon | Lucide, dipakai dengan sadar (alasan di bagian 7) |
| Mode antislop | Diterapkan saat bekerja |

**Dial: ENERGY 1 / RHYTHM 1 / MOTION 1**

- ENERGY 1: aplikasi sekolah yang dipakai harian. Tampilan tidak boleh berisik; yang menonjol adalah tugas, tenggat, dan nilai.
- RHYTHM 1: halaman berpola sama dan mudah ditebak. Ini pilihan sengaja: siswa, guru, dan orang tua harus menemukan hal yang sama di tempat yang sama di setiap halaman.
- MOTION 1: hanya perubahan state (hover, fokus, buka-tutup menu). Tidak ada animasi masuk saat scroll.

**Design Read:** aplikasi e-learning sekolah (dashboard per role) untuk siswa MTs kelas VII sampai IX, guru, admin, dan orang tua, dengan bahasa visual administratif yang tenang dan rapi, dial ENERGY 1 / RHYTHM 1 / MOTION 1.

---

## 2. Warna

Semua pasangan teks dan latar di bawah sudah dicek kontrasnya (WCAG AA: 4,5:1 untuk teks biasa, 3:1 untuk teks besar dan batas elemen).

### 2.1 Warna inti

| Token | Hex | Dipakai untuk | Alasan |
|---|---|---|---|
| `navy-900` | `#102A4C` | Latar sidebar | Biru tua paling gelap memberi bingkai yang tegas untuk navigasi, sehingga area kerja di kanan terasa terang dan lapang |
| `navy-700` | `#1D3F72` | Tombol utama, link, judul aktif | Warna utama pilihan pemilik; putih di atasnya 10,47:1 |
| `navy-600` | `#1F3A63` | Hover tombol utama | Sedikit lebih gelap dari `navy-700` agar perubahan state terasa tanpa ganti warna |
| `navy-50` | `#E8EEF7` | Latar item navigasi aktif di area terang, baris tabel terpilih | Turunan biru yang sangat muda, teks `navy-700` di atasnya 8,97:1 |
| `orange-500` | `#F08A24` | Aksen (lihat 2.3) | Aksen pilihan pemilik |
| `orange-700` | `#B4500E` | Teks oranye di latar terang | `orange-500` hanya 2,51:1 di atas putih, terlalu pucat untuk teks; `orange-700` 5,13:1 |
| `orange-50` | `#FEF1E4` | Latar penanda tenggat dekat | `orange-700` di atasnya 4,62:1 |

### 2.2 Netral

| Token | Hex | Dipakai untuk |
|---|---|---|
| `ink` | `#14213D` | Teks utama (14,9:1 di atas `canvas`) |
| `ink-muted` | `#4B5568` | Teks sekunder, keterangan, label tabel (7,0:1 di atas `canvas`) |
| `line-strong` | `#8A94A6` | Batas input dan checkbox (3,06:1, memenuhi batas elemen 3:1) |
| `line` | `#DDE2EA` | Garis pemisah dan batas kartu (dekoratif, tidak membawa informasi) |
| `canvas` | `#F6F7F9` | Latar halaman |
| `surface` | `#FFFFFF` | Latar kartu, tabel, form |

Netral diberi sedikit rona biru agar menyatu dengan biru tua, bukan abu-abu murni.

### 2.3 Aturan aksen oranye

Oranye punya **satu arti**: *ini perlu tindakan sekarang*. Karena artinya tunggal, oranye hanya boleh muncul di:

1. Penanda tenggat dekat (tugas atau kuis yang berakhir dalam 2 hari atau kurang) dan tugas yang belum dikumpulkan.
2. Satu tombol aksi terpenting di layar yang memang mendesak, misalnya "Kumpulkan tugas" saat tenggat dekat. Tombol oranye memakai teks `ink` (6,36:1), bukan putih.
3. Indikator item aktif di sidebar gelap (`orange-500` di atas `navy-900`, 5,74:1).
4. Cincin fokus keyboard (lihat 8.2).

Oranye **tidak** dipakai untuk ikon dekoratif, judul, latar section, garis hias, atau badge "baru". Satu layar idealnya hanya punya satu titik oranye yang menonjol.

### 2.4 Warna status

Warna status adalah warna fungsi, bukan bagian dari palet merek. Selalu disertai teks (warna saja tidak cukup untuk menyampaikan arti).

| Status | Teks | Latar | Contoh |
|---|---|---|---|
| Berhasil / tuntas | `#1F7A4D` | `#E8F5EE` | "Sudah dikumpulkan", "Tuntas" |
| Gagal / terlambat | `#B42318` | `#FDECEA` | "Terlambat", "Belum tuntas", pesan error |
| Perlu tindakan | `orange-700` | `orange-50` | "Tenggat 2 hari lagi", "Belum dikumpulkan" |
| Informasi | `navy-700` | `navy-50` | "Belum dinilai" |

### 2.5 Yang dilarang

- Gradient dalam bentuk apa pun. Tidak ada alasan hierarki yang membutuhkannya di aplikasi ini.
- Warna di luar daftar di atas. Kalau butuh warna baru (misalnya grafik perkembangan nilai), tambahkan ke file ini dulu beserta alasannya.
- Mode gelap, `prefers-color-scheme: dark`, dan kelas `dark:` di Tailwind. Tema yang dipilih hanya terang.

---

## 3. Tipografi

**Plus Jakarta Sans**, dimuat lewat `next/font/google`, menggantikan Inter dan Geist yang ada sekarang.

Alasan: dirancang oleh Tokotype, foundry asal Jakarta, untuk identitas kota Jakarta. Bentuknya geometris tapi ramah dan tetap jelas di ukuran kecil, cocok untuk sekolah di Indonesia dan dibaca siswa di layar ponsel.

| Peran | Ukuran / tinggi baris | Tebal | Kelas Tailwind |
|---|---|---|---|
| Judul halaman (H1) | 28px / 36px (24px di ponsel) | 700 | `text-2xl md:text-[28px] font-bold` |
| Judul bagian (H2) | 20px / 28px | 600 | `text-xl font-semibold` |
| Judul kartu (H3) | 16px / 24px | 600 | `text-base font-semibold` |
| Teks isi | 15px / 24px | 400 | `text-[15px]` |
| Label, keterangan | 13px / 20px | 500 | `text-[13px] font-medium` |
| Angka nilai besar | 36px / 40px | 700 | `text-4xl font-bold tabular-nums` |

Aturan:

- Angka (nilai, jumlah siswa, tanggal) selalu `tabular-nums` agar kolom tabel lurus.
- Tidak ada teks huruf besar semua dengan spasi lebar. Label kolom tabel ditulis biasa ("Nama siswa", bukan "NAMA SISWA").
- Tidak ada font monospace di UI.
- Paling banyak tiga ukuran teks dalam satu kartu.

---

## 4. Logo

Wordmark teks: **Science EduFun** dengan Plus Jakarta Sans 700, 18px. Di sidebar gelap berwarna putih, di halaman login berwarna `navy-700`.

- Tidak ada simbol, ikon atom, maskot, atau gambar buatan AI di samping nama.
- Nama sekolah "MTs Persis 1 Bogor" boleh ditulis di bawah wordmark dengan ukuran 13px `ink-muted` (atau `#B8C6DB` di sidebar gelap, 8,33:1).
- Favicon: huruf "S" putih di kotak `navy-700` dengan radius 6px. Jangan pakai favicon bawaan Next.js.

---

## 5. Tata letak

### 5.1 Kerangka aplikasi

- **Desktop (≥1024px):** sidebar kiri lebar 248px berlatar `navy-900`, area kerja di kanan berlatar `canvas`. Isi area kerja maksimal 1200px, padding 32px.
- **Tablet dan ponsel (<1024px):** sidebar disembunyikan. Bar atas setinggi 56px (latar `navy-900`) berisi wordmark dan tombol menu. Tombol menu membuka panel navigasi dari kiri; panel tertutup dengan tombol tutup, tombol Escape, atau klik di luar panel. Padding area kerja 16px.
- Header halaman: judul H1 di kiri, satu tombol aksi utama di kanan (di ponsel turun ke bawah judul dan selebar layar).

### 5.2 Navigasi

- Isi sidebar mengikuti role yang login dan **hanya** berisi halaman yang benar-benar sudah ada. Halaman yang belum dibangun tidak dimasukkan ke menu (tidak ada link mati, tidak ada "segera hadir" di navigasi).
- Item aktif: teks putih, latar `#1F3A63`, dan garis oranye 3px di **bawah** teks pada bar atas ponsel atau titik penanda oranye 6px di kanan teks pada sidebar. Tidak memakai garis warna di tepi kiri.
- Nama pengguna, role, dan tombol "Keluar" ada di bagian bawah sidebar. Avatar berupa inisial (dua huruf, latar `navy-700`, teks putih), bukan foto.

### 5.3 Titik fokus per role

Setiap dashboard punya **satu** hal yang paling menonjol. Sisanya mengalah.

| Role | Titik fokus dashboard |
|---|---|
| Siswa | Daftar tugas dan kuis aktif, diurutkan dari tenggat terdekat |
| Guru | Pengumpulan tugas yang belum dinilai |
| Orang tua | Ringkasan per anak: tugas yang belum dikumpulkan dan nilai terbaru |
| Admin | Daftar data yang dikelola (guru, siswa, orang tua, mapel, kelas) |

Tidak ada kartu statistik dekoratif berderet di atas dashboard. Angka hanya ditampilkan kalau berasal dari data nyata di database dan membantu tindakan (misalnya "5 pengumpulan belum dinilai" yang bisa diklik ke daftarnya).

### 5.4 Jarak

Skala dasar 4px. Nilai yang dipakai: 4, 8, 12, 16, 24, 32, 48.

- Antar elemen dalam satu kartu: 12 atau 16.
- Padding kartu: 20 (desktop), 16 (ponsel).
- Antar kartu atau antar bagian halaman: 24.
- Antara header halaman dan isi: 32.

---

## 6. Komponen

### 6.1 Sudut dan bayangan

| Elemen | Radius |
|---|---|
| Tombol, input, select | 6px |
| Kartu, tabel, panel | 8px |
| Dialog | 12px |
| Badge status | 4px |
| Avatar inisial | lingkaran penuh |

Tidak ada elemen berbentuk pil selain avatar. Perbedaan radius dipakai untuk membedakan tingkat elemen (kontrol kecil < wadah < lapisan di atas halaman).

Bayangan hanya untuk elemen yang **melayang di atas halaman**: dropdown, dialog, panel navigasi ponsel. Kartu dan tabel memakai garis `line` 1px, tanpa bayangan. Alasan: kartu tidak lebih tinggi dari halaman, jadi tidak perlu terlihat melayang.

### 6.2 Tombol

| Varian | Tampilan | Dipakai untuk |
|---|---|---|
| Utama | Latar `navy-700`, teks putih, hover `navy-600` | Satu aksi utama per layar: "Simpan nilai", "Buat tugas" |
| Mendesak | Latar `orange-500`, teks `ink` | Hanya aksi yang mengejar tenggat: "Kumpulkan tugas", "Kerjakan kuis" saat tenggat dekat |
| Sekunder | Latar putih, garis `line-strong`, teks `ink` | Aksi pendamping: "Batal", "Unduh materi" |
| Bahaya | Latar putih, garis dan teks `#B42318` | "Hapus"; selalu lewat dialog konfirmasi |
| Teks | Tanpa latar, teks `navy-700`, garis bawah saat hover | Aksi ringan di dalam tabel: "Lihat", "Ubah" |

- Tinggi minimal 40px di desktop dan 44px di ponsel.
- Label tombol adalah kata kerja yang spesifik ("Kumpulkan tugas", "Kirim jawaban", "Simpan perubahan"). Dilarang "Get Started", "Learn More", "Mulai", "Selengkapnya" tanpa objek.
- Tidak ada panah dekoratif di tombol. Panah hanya untuk navigasi halaman (sebelumnya / berikutnya pada soal kuis).
- Saat memproses: tombol nonaktif dan label berubah ("Menyimpan..."), lebar tombol tetap.

### 6.3 Form

- Label selalu terlihat di atas input (tidak memakai placeholder sebagai label).
- Input: tinggi 40px (44px di ponsel), garis `line-strong`, latar putih, teks `ink`.
- Pesan error di bawah input, teks `#B42318` 13px, dengan kalimat yang menjelaskan cara memperbaiki ("Tenggat harus setelah tanggal hari ini").
- Field wajib ditandai teks "(wajib)" di label, bukan bintang merah saja.

### 6.4 Tabel dan daftar

- Tabel untuk data guru dan admin (daftar siswa, pengumpulan, rekap nilai). Header berlatar `canvas`, teks `ink-muted` 13px 600.
- Di bawah 768px, tabel berubah menjadi daftar bertumpuk: setiap baris menjadi blok dengan label kecil di atas nilainya. Tidak ada scroll horizontal kecuali tabel rekap nilai yang memang lebar; bagian itu boleh scroll horizontal **di dalam wadahnya sendiri** dengan kolom nama siswa tetap di kiri.
- Daftar tugas dan materi siswa memakai baris daftar, bukan kartu yang seragam ukurannya.

### 6.5 Badge status

Teks 13px 500, padding 2px 8px, radius 4px, warna dari tabel 2.4. Tanpa titik, tanpa garis tepi, tanpa huruf besar semua. Badge hanya untuk status nyata dari data (Sudah dikumpulkan, Terlambat, Belum dinilai, Tuntas).

### 6.6 Motif identitas: blok tenggat

Elemen yang berulang dan menjadi ciri aplikasi ini adalah **blok tenggat**: kotak 48x52px berisi tanggal besar (20px 700, `tabular-nums`) dan singkatan bulan di bawahnya (12px, `ink-muted`), seperti lembar kalender meja.

- Muncul di kiri setiap baris tugas dan kuis, di semua role.
- Tampilan biasa: latar `canvas`, garis `line`.
- Tenggat ≤ 2 hari atau belum dikumpulkan: latar `orange-50`, tanggal `orange-700`.
- Lewat tenggat: latar `#FDECEA`, tanggal `#B42318`.
- Sudah dikumpulkan: latar `#E8F5EE`, tanggal `#1F7A4D`.
- Di sebelah kanan blok selalu ada keterangan teks (misalnya "Sisa 2 hari" atau "Dikumpulkan 3 Des"), sehingga arti tidak hanya bergantung pada warna.

Alasan: masalah utama siswa dan guru di skripsi adalah tugas dan tenggat yang tercecer di grup pesan. Blok tenggat membuat tenggat menjadi hal pertama yang terlihat.

### 6.7 Tampilan nilai

Nilai ditampilkan sebagai angka besar (`text-4xl font-bold tabular-nums`, `ink`) diikuti "/100" kecil `ink-muted`. Contoh: **80**/100. Tanpa lingkaran progres, tanpa bintang, tanpa emoji. Status ketuntasan ditulis sebagai badge di sebelahnya.

---

## 7. Ikon

**Lucide** (`lucide-react`), pilihan sadar pemilik proyek karena kemudahan dan kelengkapannya. Supaya tidak terlihat seperti template:

- Ukuran 20px di navigasi, 16px di dalam tombol dan tabel. `strokeWidth={2}`.
- Ikon hanya dipakai bila maknanya langsung terkait isi: buku untuk Materi, berkas untuk Tugas, daftar centang untuk Kuis, grafik untuk Nilai, pengguna untuk data akun, unggah, unduh, hapus, kalender.
- Selalu disertai label teks. Tombol yang hanya berisi ikon (misalnya tombol menu, tutup dialog) wajib punya `aria-label`.
- Dilarang: Sparkles, Star, Wand, Zap, Gem, Bot, Rocket, atau ikon apa pun yang dipakai sebagai hiasan.
- Ikon tidak diberi lingkaran atau kotak berwarna di belakangnya.

---

## 8. Interaksi dan aksesibilitas

### 8.1 Gerak (MOTION 1)

- Transisi warna dan latar 150ms `ease-out` untuk hover dan fokus.
- Panel navigasi ponsel dan dialog muncul dengan transisi 150ms (geser atau pudar), tanpa memantul.
- Tidak ada animasi fade-up, melayang, atau angka yang menghitung naik.
- Hormati `prefers-reduced-motion`: semua transisi dimatikan.

### 8.2 Keyboard dan fokus

- Semua kontrol bisa dicapai dengan Tab sesuai urutan visual, diaktifkan dengan Enter atau Spasi.
- Dialog dan panel navigasi tertutup dengan Escape dan fokus kembali ke tombol pembukanya.
- Cincin fokus: `outline: 2px solid #D9680F; outline-offset: 2px` di latar terang (3,54:1), dan `#F08A24` di sidebar gelap (5,74:1). Dilarang `outline: none` tanpa pengganti.

### 8.3 Keadaan data (wajib di setiap tampilan data)

| Keadaan | Tampilan |
|---|---|
| Memuat | Kerangka abu-abu muda dengan bentuk yang sama dengan isi aslinya (baris daftar, baris tabel). Tidak memakai spinner di tengah layar kosong |
| Kosong | Satu kalimat yang menjelaskan keadaan dan, bila ada, satu aksi berikutnya. Contoh siswa: "Belum ada tugas untuk kelas VIII-A." Contoh guru: "Belum ada tugas. Buat tugas pertama untuk kelas Anda." dengan tombol "Buat tugas". Tanpa ilustrasi |
| Error | Kalimat yang menyebut apa yang gagal ("Daftar tugas gagal dimuat.") dan tombol "Coba lagi" yang benar-benar memuat ulang data |

### 8.4 Ponsel

- Tidak ada scroll horizontal di halaman.
- Target sentuh minimal 44x44px.
- Diuji di lebar 360px (ponsel Android murah yang umum dipakai siswa) dan 1280px.

---

## 9. Teks UI

- Semua teks UI masuk ke `src/lib/dictionaries/id.ts` dan `en.ts`. Bahasa utama Indonesia.
- Kalimat pendek, jelas, sopan. Tanpa emoji, tanpa tanda pisah panjang, tanpa kata promosi ("canggih", "revolusioner", "seamless", "AI powered").
- Sapaan ke pengguna memakai "Anda" sampai pemilik proyek memutuskan lain.
- Tidak ada testimoni, statistik, atau klaim yang tidak berasal dari data nyata.
- Judul metadata aplikasi diganti dari "EduFun Portal - Child-Friendly E-Learning" (teks bawaan yang menyebut sekolah dasar) menjadi nama dan deskripsi yang sesuai MTs Persis 1 Bogor.

---

## 10. Token untuk Tailwind CSS v4

Salin ke `src/app/globals.css` saat implementasi (menggantikan isi bawaan Create Next App, termasuk blok `prefers-color-scheme: dark`).

```css
@import "tailwindcss";

@theme {
  --font-sans: var(--font-jakarta), ui-sans-serif, system-ui, sans-serif;

  --color-navy-900: #102a4c;
  --color-navy-700: #1d3f72;
  --color-navy-600: #1f3a63;
  --color-navy-50: #e8eef7;
  --color-orange-500: #f08a24;
  --color-orange-700: #b4500e;
  --color-orange-50: #fef1e4;
  --color-focus: #d9680f;

  --color-ink: #14213d;
  --color-ink-muted: #4b5568;
  --color-line-strong: #8a94a6;
  --color-line: #dde2ea;
  --color-canvas: #f6f7f9;
  --color-surface: #ffffff;

  --color-success: #1f7a4d;
  --color-success-bg: #e8f5ee;
  --color-danger: #b42318;
  --color-danger-bg: #fdecea;

  --radius-control: 6px;
  --radius-card: 8px;
  --radius-dialog: 12px;
}

body {
  background: var(--color-canvas);
  color: var(--color-ink);
  font-family: var(--font-sans);
}

:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition-duration: 0ms !important;
    animation-duration: 0ms !important;
  }
}
```

Di `src/app/layout.tsx`:

```tsx
import { Plus_Jakarta_Sans } from "next/font/google"

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
})

// <html lang="id" className={jakarta.variable}>
```

Catatan: nama token `orange-500`, `orange-700`, dan `orange-50` menimpa skala oranye bawaan Tailwind. Ini sengaja, supaya tidak ada oranye lain yang tidak sengaja dipakai.

---

## 11. Daftar periksa sebelum UI dianggap selesai

- [ ] Hanya warna dari bagian 2 yang dipakai; oranye hanya untuk "perlu tindakan sekarang".
- [ ] Setiap layar punya satu titik fokus yang jelas.
- [ ] Blok tenggat dipakai di setiap daftar tugas dan kuis.
- [ ] Semua tampilan data punya keadaan memuat, kosong, dan error.
- [ ] Semua link dan tombol punya tujuan nyata; menu hanya berisi halaman yang ada.
- [ ] Bisa dipakai penuh dengan keyboard, cincin fokus terlihat.
- [ ] Tidak ada scroll horizontal di 360px; target sentuh ≥ 44px.
- [ ] Tidak ada gradient, emoji, tanda pisah panjang, bayangan di kartu, atau elemen berbentuk pil selain avatar.
- [ ] Semua teks UI ada di kamus `id.ts` dan `en.ts`.
