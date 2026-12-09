import { prisma } from './prisma'
import bcrypt from 'bcryptjs'

// Data demo MTs Persis 1 Bogor, tahun ajaran 2026/2027.
// Semua akun memakai password demo123. Email mengikuti pola lama
// (teacher1..10, student1..10, parent1..10) supaya resep uji tetap berlaku.

const PASSWORD = 'demo123'
const ACADEMIC_YEAR = '2026/2027'
const DAY = 24 * 60 * 60 * 1000

const CLASSES = [
  { key: 'VII', name: 'VII-A', gradeLevel: 7 },
  { key: 'VIII', name: 'VIII-A', gradeLevel: 8 },
  { key: 'IX', name: 'IX-A', gradeLevel: 9 },
] as const
type ClassKey = (typeof CLASSES)[number]['key']

// Satu guru per mata pelajaran, mengampu mapel itu di ketiga kelas (KT-08: mapel per kelas).
const TEACHERS = [
  { name: 'Dewi Rahmawati, S.Pd.', subject: 'IPA', description: 'Ilmu Pengetahuan Alam' },
  { name: 'Ahmad Fauzi, S.Pd.', subject: 'Matematika', description: 'Matematika' },
  { name: 'Rina Kartika, S.Pd.', subject: 'Bahasa Indonesia', description: 'Bahasa Indonesia' },
  { name: 'Hendra Saputra, S.Pd.', subject: 'Bahasa Inggris', description: 'Bahasa Inggris' },
  { name: 'Nurul Hidayah, S.Pd.', subject: 'IPS', description: 'Ilmu Pengetahuan Sosial' },
  { name: 'Muhammad Ridwan, Lc.', subject: 'Bahasa Arab', description: 'Bahasa Arab' },
  { name: 'Abdul Hakim, S.Ag.', subject: 'Fikih', description: 'Fikih' },
  { name: 'Fitri Handayani, S.Pd.I.', subject: 'Akidah Akhlak', description: 'Akidah Akhlak' },
  { name: 'Yusuf Maulana, S.Pd.I.', subject: "Al-Qur'an Hadis", description: "Al-Qur'an Hadis" },
  { name: 'Rizky Pratama, S.Pd.', subject: 'PJOK', description: 'Pendidikan Jasmani, Olahraga, dan Kesehatan' },
] as const

// student1-4 di VII-A, student5-7 di VIII-A, student8-10 di IX-A.
const STUDENTS: { name: string; classKey: ClassKey }[] = [
  { name: 'Muhammad Rafi Alfarizi', classKey: 'VII' },
  { name: 'Aisyah Putri Ramadhani', classKey: 'VII' },
  { name: 'Fadhil Akbar Hidayat', classKey: 'VII' },
  { name: 'Nabila Azzahra', classKey: 'VII' },
  { name: 'Zaki Maulana Ishaq', classKey: 'VIII' },
  { name: 'Salsabila Nur Aini', classKey: 'VIII' },
  { name: 'Hafiz Ramadhan', classKey: 'VIII' },
  { name: 'Khansa Aulia Rahma', classKey: 'IX' },
  { name: 'Rayhan Firmansyah', classKey: 'IX' },
  { name: 'Alya Nurfadilah', classKey: 'IX' },
]

// parent{n} adalah orang tua student{n}. parent1 juga orang tua student8 (kakak beradik),
// untuk menguji orang tua dengan lebih dari satu anak.
const PARENTS = [
  'Dedi Kurniawan',
  'Yanti Suryani',
  'Agus Setiawan',
  'Lilis Rohayati',
  'Ujang Saepudin',
  'Euis Komariah',
  'Budi Santoso',
  'Neneng Hasanah',
  'Iwan Ridwan',
  'Tati Sumiati',
]
const EXTRA_PARENT_LINKS = [{ parent: 1, student: 8 }]

type MaterialSeed = {
  teacher: number
  classKey: ClassKey
  title: string
  description: string
  content: string
  status: 'DRAFT' | 'PUBLISHED'
}

const MATERIALS: MaterialSeed[] = [
  {
    teacher: 1,
    classKey: 'VII',
    title: 'Besaran Pokok dan Besaran Turunan',
    description: 'Mengenal tujuh besaran pokok beserta satuan SI-nya dan contoh besaran turunan.',
    status: 'PUBLISHED',
    content: `Besaran adalah sesuatu yang dapat diukur dan dinyatakan dengan angka dan satuan.

Besaran pokok adalah besaran yang satuannya ditetapkan lebih dulu dan tidak diturunkan dari besaran lain. Ada tujuh besaran pokok dalam Sistem Internasional (SI):
1. Panjang, satuan meter (m)
2. Massa, satuan kilogram (kg)
3. Waktu, satuan sekon (s)
4. Suhu, satuan kelvin (K)
5. Kuat arus listrik, satuan ampere (A)
6. Jumlah zat, satuan mol (mol)
7. Intensitas cahaya, satuan kandela (cd)

Besaran turunan adalah besaran yang diturunkan dari besaran pokok. Contohnya:
- Luas = panjang x lebar, satuan m²
- Volume = panjang x lebar x tinggi, satuan m³
- Kecepatan = jarak : waktu, satuan m/s
- Massa jenis = massa : volume, satuan kg/m³

Latihan: tuliskan tiga benda di sekitarmu, lalu sebutkan besaran apa saja yang dapat diukur dari benda itu.`,
  },
  {
    teacher: 1,
    classKey: 'VII',
    title: 'Alat Ukur Panjang, Massa, dan Waktu',
    description: 'Cara memakai mistar, jangka sorong, neraca, dan stopwatch dengan benar.',
    status: 'PUBLISHED',
    content: `Setiap alat ukur punya ketelitian, yaitu nilai terkecil yang masih dapat dibaca.

Alat ukur panjang:
- Mistar: ketelitian 1 mm (0,1 cm). Cocok untuk mengukur buku atau meja.
- Jangka sorong: ketelitian 0,1 mm. Cocok untuk diameter pensil atau tebal uang logam.
- Mikrometer sekrup: ketelitian 0,01 mm. Cocok untuk tebal kertas atau diameter kawat.

Alat ukur massa:
- Neraca Ohaus dan neraca digital. Pastikan neraca menunjukkan angka nol sebelum benda diletakkan.

Alat ukur waktu:
- Stopwatch untuk mengukur selang waktu singkat, misalnya waktu lari 100 meter.

Saat membaca skala, posisikan mata tegak lurus dengan skala agar tidak terjadi kesalahan paralaks.`,
  },
  {
    teacher: 1,
    classKey: 'VII',
    title: 'Konversi Satuan',
    description: 'Mengubah satuan panjang, massa, dan waktu dengan tangga satuan.',
    status: 'PUBLISHED',
    content: `Tangga satuan panjang: km, hm, dam, m, dm, cm, mm. Setiap turun satu anak tangga dikali 10, setiap naik satu anak tangga dibagi 10.

Contoh:
- 2,5 km = 2.500 m
- 150 cm = 1,5 m
- 1 jam = 60 menit = 3.600 sekon

Tangga satuan massa: kg, hg, dag, g, dg, cg, mg. Aturannya sama dengan tangga satuan panjang, jadi 1 kg = 1.000 g.

Latihan: ubahlah 3,2 km ke meter dan 45 menit ke sekon.`,
  },
  {
    teacher: 1,
    classKey: 'VIII',
    title: 'Rangka dan Jenis Tulang',
    description: 'Fungsi rangka manusia dan pembagian tulang menurut bentuknya.',
    status: 'PUBLISHED',
    content: `Rangka manusia berfungsi untuk:
1. Memberi bentuk tubuh
2. Melindungi organ penting, misalnya tengkorak melindungi otak
3. Tempat melekatnya otot
4. Tempat pembentukan sel darah di sumsum merah

Jenis tulang menurut bentuknya:
- Tulang pipa: panjang dan berongga, contohnya tulang paha dan tulang lengan atas.
- Tulang pipih: tipis dan lebar, contohnya tulang tengkorak, tulang belikat, dan tulang rusuk.
- Tulang pendek: berbentuk seperti kubus, contohnya tulang pergelangan tangan.
- Tulang tidak beraturan: contohnya ruas tulang belakang.

Tulang dibentuk oleh sel osteoblas. Pada anak-anak, sebagian rangka masih berupa tulang rawan yang lama-kelamaan mengeras.`,
  },
  {
    teacher: 1,
    classKey: 'VIII',
    title: 'Sendi dan Otot',
    description: 'Macam-macam sendi gerak dan tiga jenis otot pada tubuh manusia.',
    status: 'PUBLISHED',
    content: `Sendi adalah hubungan antartulang.
- Sinartrosis: tidak dapat digerakkan, contohnya hubungan antartulang tengkorak.
- Amfiartrosis: dapat digerakkan sedikit, contohnya hubungan ruas tulang belakang.
- Diartrosis: dapat digerakkan bebas. Contohnya sendi engsel (siku dan lutut), sendi peluru (bahu dan pangkal paha), sendi putar (antara tulang atlas dan tulang pemutar atau aksis), dan sendi pelana (ibu jari).

Jenis otot:
- Otot rangka: melekat pada tulang, bekerja secara sadar.
- Otot polos: terdapat pada dinding saluran pencernaan dan pembuluh darah, bekerja tidak sadar.
- Otot jantung: hanya ada di jantung, bekerja tidak sadar dan terus-menerus.`,
  },
  {
    teacher: 1,
    classKey: 'VIII',
    title: 'Gangguan pada Sistem Gerak',
    description: 'Kelainan tulang belakang dan cara menjaga kesehatan sistem gerak.',
    status: 'PUBLISHED',
    content: `Kelainan tulang belakang:
- Skoliosis: tulang belakang membengkok ke samping.
- Lordosis: tulang belakang bagian pinggang terlalu membengkok ke depan.
- Kifosis: tulang belakang bagian punggung terlalu membengkok ke belakang.

Gangguan lain: osteoporosis (tulang keropos), rakitis (kekurangan vitamin D), dan patah tulang.

Cara menjaga kesehatan sistem gerak: duduk dengan punggung tegak, tidak membawa tas terlalu berat di satu bahu, berolahraga teratur, serta makan makanan yang mengandung kalsium dan vitamin D.`,
  },
  {
    teacher: 1,
    classKey: 'IX',
    title: 'Muatan Listrik dan Cara Memberi Muatan',
    description: 'Asal muatan listrik, interaksi muatan, dan percobaan menggosok benda.',
    status: 'PUBLISHED',
    content: `Setiap atom tersusun atas proton (bermuatan positif), elektron (bermuatan negatif), dan neutron (tidak bermuatan).

Benda bermuatan negatif bila kelebihan elektron dan bermuatan positif bila kekurangan elektron. Saat dua benda digosokkan, yang berpindah adalah elektron.

Contoh:
- Penggaris plastik digosok dengan rambut kering: penggaris menerima elektron sehingga bermuatan negatif dan dapat menarik potongan kertas kecil.
- Kaca digosok dengan kain sutra: elektron berpindah dari kaca ke sutra, sehingga kaca bermuatan positif.

Interaksi muatan: muatan sejenis tolak-menolak, muatan berbeda jenis tarik-menarik.

Elektroskop adalah alat untuk mengetahui apakah suatu benda bermuatan listrik.`,
  },
  {
    teacher: 1,
    classKey: 'IX',
    title: 'Hukum Coulomb',
    description: 'Hubungan gaya listrik dengan besar muatan dan jarak antarmuatan.',
    status: 'PUBLISHED',
    content: `Hukum Coulomb menyatakan bahwa besar gaya tarik-menarik atau tolak-menolak antara dua muatan sebanding dengan hasil kali kedua muatan dan berbanding terbalik dengan kuadrat jarak keduanya.

F = k x q1 x q2 / r²

Keterangan:
- F: gaya Coulomb (newton)
- k: konstanta, 9 x 10⁹ N·m²/C²
- q1, q2: besar muatan (coulomb)
- r: jarak antarmuatan (meter)

Contoh: bila jarak dua muatan dijadikan dua kali semula, gaya menjadi 1/4 kali semula. Bila jarak dijadikan setengahnya, gaya menjadi 4 kali semula.`,
  },
  {
    teacher: 1,
    classKey: 'IX',
    title: 'Petir dan Penangkal Petir',
    description: 'Proses terjadinya petir dan cara kerja penangkal petir.',
    status: 'PUBLISHED',
    content: `Petir terjadi karena perpindahan muatan listrik dalam jumlah besar antara awan dan bumi, atau antarawan.

Penangkal petir berupa batang logam runcing di atap gedung yang dihubungkan dengan kabel ke tanah. Fungsinya mengalirkan muatan listrik dari petir ke tanah agar tidak merusak bangunan.

Saat terjadi petir, hindari berteduh di bawah pohon tinggi dan menjauhlah dari tanah lapang.`,
  },
  {
    teacher: 1,
    classKey: 'VII',
    title: 'Rencana Praktikum Massa Jenis',
    description: 'Panduan praktikum mengukur massa jenis batu dengan gelas ukur.',
    status: 'DRAFT',
    content: `Alat dan bahan: neraca, gelas ukur, air, dan batu kecil.

Langkah: timbang batu, catat volume air awal di gelas ukur, masukkan batu, lalu catat volume akhir. Massa jenis = massa : (volume akhir - volume awal).

Draf ini belum dibagikan ke siswa.`,
  },
  {
    teacher: 2,
    classKey: 'VII',
    title: 'Operasi Bilangan Bulat',
    description: 'Penjumlahan, pengurangan, perkalian, dan pembagian bilangan bulat.',
    status: 'PUBLISHED',
    content: `Bilangan bulat terdiri atas bilangan bulat negatif, nol, dan bilangan bulat positif.

Aturan tanda pada perkalian dan pembagian:
- positif x positif = positif
- negatif x negatif = positif
- positif x negatif = negatif

Mengurangi sama dengan menambah lawannya: 15 - (-4) = 15 + 4 = 19.

Contoh soal cerita: suhu di puncak gunung pagi hari -3°C, lalu naik 8°C pada siang hari. Suhu siang hari adalah -3 + 8 = 5°C.`,
  },
  {
    teacher: 3,
    classKey: 'VII',
    title: 'Teks Deskripsi',
    description: 'Ciri, struktur, dan kaidah kebahasaan teks deskripsi.',
    status: 'PUBLISHED',
    content: `Teks deskripsi adalah teks yang menggambarkan suatu objek (tempat, benda, orang, atau suasana) secara rinci sehingga pembaca seolah-olah melihat atau merasakannya sendiri.

Struktur teks deskripsi:
1. Identifikasi: gambaran umum objek.
2. Deskripsi bagian: rincian objek dari berbagai sisi.
3. Simpulan atau kesan (tidak wajib).

Kaidah kebahasaan: memakai kata sifat, kata yang berkaitan dengan pancaindra, dan majas perbandingan.

Tugas latihan: deskripsikan halaman sekolahmu dalam satu paragraf.`,
  },
]

type QuestionSeed = { text: string; options: [string, string, string, string]; key: 0 | 1 | 2 | 3 }
type QuizSeed = {
  teacher: number
  classKey: ClassKey
  title: string
  description: string
  timeLimit: number
  questions: QuestionSeed[]
}

const QUIZZES: QuizSeed[] = [
  {
    teacher: 1,
    classKey: 'VII',
    title: 'Kuis Besaran dan Pengukuran',
    description: 'Sepuluh soal pilihan ganda tentang besaran, satuan, dan alat ukur.',
    timeLimit: 20,
    questions: [
      { text: 'Satuan SI untuk massa adalah ...', options: ['gram', 'kilogram', 'ons', 'pon'], key: 1 },
      { text: 'Besaran berikut yang termasuk besaran pokok adalah ...', options: ['kecepatan', 'luas', 'suhu', 'gaya'], key: 2 },
      { text: 'Alat ukur panjang yang memiliki ketelitian 0,1 mm adalah ...', options: ['jangka sorong', 'mistar', 'mikrometer sekrup', 'meteran kain'], key: 0 },
      { text: 'Satuan SI untuk suhu adalah ...', options: ['celsius', 'fahrenheit', 'reamur', 'kelvin'], key: 3 },
      { text: 'Besaran berikut yang termasuk besaran turunan adalah ...', options: ['panjang', 'volume', 'waktu', 'massa'], key: 1 },
      { text: '2,5 km sama dengan ... m.', options: ['25', '250', '2.500', '25.000'], key: 2 },
      { text: 'Alat yang tepat untuk mengukur waktu lomba lari 100 meter adalah ...', options: ['stopwatch', 'jam dinding', 'kalender', 'neraca'], key: 0 },
      { text: 'Massa jenis diturunkan dari besaran pokok ...', options: ['massa dan waktu', 'panjang dan waktu', 'massa dan suhu', 'massa dan panjang'], key: 3 },
      { text: 'Satuan SI untuk kuat arus listrik adalah ...', options: ['volt', 'ampere', 'ohm', 'watt'], key: 1 },
      { text: '1 jam sama dengan ... sekon.', options: ['60', '600', '3.600', '36.000'], key: 2 },
    ],
  },
  {
    teacher: 1,
    classKey: 'VIII',
    title: 'Kuis Sistem Gerak Manusia',
    description: 'Sepuluh soal pilihan ganda tentang tulang, sendi, dan otot.',
    timeLimit: 20,
    questions: [
      { text: 'Tulang penyusun tengkorak termasuk jenis tulang ...', options: ['pipa', 'pipih', 'pendek', 'tidak beraturan'], key: 1 },
      { text: 'Sendi pada siku termasuk sendi ...', options: ['engsel', 'peluru', 'putar', 'pelana'], key: 0 },
      { text: 'Sendi yang menghubungkan tulang lengan atas dengan bahu adalah sendi ...', options: ['engsel', 'pelana', 'peluru', 'putar'], key: 2 },
      { text: 'Otot yang terdapat pada dinding usus adalah otot ...', options: ['rangka', 'jantung', 'lurik', 'polos'], key: 3 },
      { text: 'Otot jantung bekerja secara ...', options: ['tidak sadar dan terus-menerus', 'sadar dan terus-menerus', 'sadar dan sesekali', 'hanya saat berolahraga'], key: 0 },
      { text: 'Sel yang berperan membentuk tulang adalah ...', options: ['kondrosit', 'osteoblas', 'eritrosit', 'neuron'], key: 1 },
      { text: 'Kelainan tulang belakang yang membengkok ke samping disebut ...', options: ['lordosis', 'kifosis', 'skoliosis', 'osteoporosis'], key: 2 },
      { text: 'Contoh hubungan antartulang yang tidak dapat digerakkan terdapat pada ...', options: ['lutut', 'siku', 'pergelangan tangan', 'tulang tengkorak'], key: 3 },
      { text: 'Tulang paha termasuk jenis tulang ...', options: ['pipa', 'pipih', 'pendek', 'tidak beraturan'], key: 0 },
      { text: 'Berikut yang bukan fungsi rangka adalah ...', options: ['memberi bentuk tubuh', 'mencerna makanan', 'melindungi organ penting', 'tempat melekatnya otot'], key: 1 },
    ],
  },
  {
    teacher: 1,
    classKey: 'IX',
    title: 'Kuis Listrik Statis',
    description: 'Sepuluh soal pilihan ganda tentang muatan listrik, hukum Coulomb, dan petir.',
    timeLimit: 25,
    questions: [
      { text: 'Suatu benda bermuatan positif apabila benda tersebut ...', options: ['kelebihan elektron', 'kelebihan neutron', 'kekurangan elektron', 'kekurangan proton'], key: 2 },
      { text: 'Dua benda yang muatannya sejenis akan ...', options: ['tolak-menolak', 'tarik-menarik', 'tidak berinteraksi', 'bertukar proton'], key: 0 },
      { text: 'Penggaris plastik yang digosok dengan rambut kering dapat menarik potongan kertas kecil karena ...', options: ['penggaris menjadi panas', 'kertas bermuatan positif sejak awal', 'penggaris menjadi magnet', 'penggaris menjadi bermuatan listrik'], key: 3 },
      { text: 'Alat untuk mengetahui apakah suatu benda bermuatan listrik adalah ...', options: ['amperemeter', 'elektroskop', 'voltmeter', 'termometer'], key: 1 },
      { text: 'Partikel yang berpindah ketika dua benda digosokkan adalah ...', options: ['proton', 'neutron', 'elektron', 'inti atom'], key: 2 },
      { text: 'Satuan SI untuk muatan listrik adalah ...', options: ['coulomb', 'ampere', 'volt', 'newton'], key: 0 },
      { text: 'Menurut hukum Coulomb, gaya listrik berbanding terbalik dengan ...', options: ['jarak antarmuatan', 'besar muatan', 'hasil kali muatan', 'kuadrat jarak antarmuatan'], key: 3 },
      { text: 'Jika jarak dua muatan dijadikan dua kali semula, gaya Coulomb menjadi ... kali semula.', options: ['2', '1/4', '4', '1/2'], key: 1 },
      { text: 'Petir terjadi karena ...', options: ['gesekan angin dengan awan', 'pemuaian udara panas', 'perpindahan muatan listrik antara awan dan bumi', 'pantulan cahaya matahari'], key: 2 },
      { text: 'Fungsi penangkal petir adalah ...', options: ['mengalirkan muatan listrik ke tanah', 'menyimpan muatan listrik', 'menolak awan bermuatan', 'membangkitkan listrik untuk gedung'], key: 0 },
    ],
  },
  {
    teacher: 2,
    classKey: 'VII',
    title: 'Kuis Bilangan Bulat',
    description: 'Sepuluh soal pilihan ganda tentang operasi bilangan bulat.',
    timeLimit: 30,
    questions: [
      { text: 'Hasil dari -7 + 12 adalah ...', options: ['-19', '-5', '5', '19'], key: 2 },
      { text: 'Hasil dari 15 - (-4) adalah ...', options: ['19', '11', '-11', '-19'], key: 0 },
      { text: 'Hasil dari -6 x 4 adalah ...', options: ['24', '-10', '10', '-24'], key: 3 },
      { text: 'Hasil dari -36 : (-9) adalah ...', options: ['-4', '4', '-27', '27'], key: 1 },
      { text: 'Suhu pagi hari -3°C, lalu naik 8°C. Suhu sekarang adalah ...', options: ['-11°C', '-5°C', '5°C', '11°C'], key: 2 },
      { text: 'Urutan bilangan dari yang terkecil adalah ...', options: ['-5, -2, 0, 3', '-2, -5, 0, 3', '0, -2, -5, 3', '3, 0, -2, -5'], key: 0 },
      { text: 'Hasil dari 2⁵ adalah ...', options: ['10', '25', '16', '32'], key: 3 },
      { text: 'KPK dari 12 dan 18 adalah ...', options: ['6', '36', '72', '216'], key: 1 },
      { text: 'FPB dari 24 dan 36 adalah ...', options: ['6', '8', '12', '72'], key: 2 },
      { text: 'Hasil dari (-2)³ adalah ...', options: ['-8', '8', '-6', '6'], key: 0 },
    ],
  },
]

type SubmissionSeed = {
  student: number
  submittedDaysAgo: number
  text: string
  score?: number
  feedback?: string
}
type AssignmentSeed = {
  teacher: number
  classKey: ClassKey
  title: string
  description: string
  instructions: string
  deadlineInDays: number
  submissionType: 'TEXT' | 'BOTH'
  submissions: SubmissionSeed[]
}

const ASSIGNMENTS: AssignmentSeed[] = [
  {
    teacher: 1,
    classKey: 'VII',
    title: 'Laporan Pengukuran Benda di Rumah',
    description: 'Ukur panjang dan massa tiga benda di rumah, lalu tulis hasilnya.',
    instructions:
      'Pilih tiga benda di rumah. Ukur panjangnya dengan mistar dan massanya dengan timbangan. Tuliskan nama benda, hasil ukur, satuan, dan alat ukur yang dipakai.',
    deadlineInDays: -3,
    submissionType: 'TEXT',
    submissions: [
      {
        student: 1,
        submittedDaysAgo: 5,
        text: 'Buku tulis: panjang 21 cm (mistar), massa 150 g (timbangan dapur). Botol minum: tinggi 24 cm, massa 320 g. Sendok: panjang 15 cm, massa 30 g.',
        score: 85,
        feedback: 'Pengukuran rapi dan satuannya lengkap. Lain kali sebutkan ketelitian alat ukurnya.',
      },
      {
        student: 2,
        submittedDaysAgo: 4,
        text: 'Kotak pensil panjang 20 cm massa 200 g. Gelas tinggi 12 cm massa 250 g. Penghapus panjang 5 cm.',
        score: 78,
        feedback: 'Massa penghapus belum ditulis dan alat ukur tidak disebutkan.',
      },
      {
        student: 3,
        submittedDaysAgo: 1,
        text: 'Meja belajar panjang 100 cm. Tas sekolah massa 3 kg. Sepatu panjang 25 cm massa 400 g.',
      },
    ],
  },
  {
    teacher: 1,
    classKey: 'VII',
    title: 'Tabel Besaran Pokok dan Satuannya',
    description: 'Buat tabel tujuh besaran pokok, satuan SI, dan alat ukurnya.',
    instructions: 'Buat tabel berisi tiga kolom: besaran pokok, satuan SI beserta simbolnya, dan satu contoh alat ukur.',
    deadlineInDays: 7,
    submissionType: 'TEXT',
    submissions: [
      {
        student: 2,
        submittedDaysAgo: 1,
        text: 'Panjang - meter (m) - mistar; Massa - kilogram (kg) - neraca; Waktu - sekon (s) - stopwatch; Suhu - kelvin (K) - termometer; Kuat arus - ampere (A) - amperemeter; Jumlah zat - mol (mol); Intensitas cahaya - kandela (cd) - lux meter.',
      },
    ],
  },
  {
    teacher: 1,
    classKey: 'VIII',
    title: 'Pengamatan Gerak Sendi',
    description: 'Amati gerak empat sendi pada tubuhmu dan tentukan jenisnya.',
    instructions:
      'Gerakkan siku, bahu, lutut, dan leher. Untuk tiap sendi, tuliskan arah gerak yang bisa dilakukan dan jenis sendinya. Foto pengamatan boleh dilampirkan setelah fitur unggah tersedia.',
    deadlineInDays: 5,
    submissionType: 'BOTH',
    submissions: [
      {
        student: 5,
        submittedDaysAgo: 2,
        text: 'Siku: hanya menekuk dan meluruskan, sendi engsel. Bahu: bisa berputar ke segala arah, sendi peluru. Lutut: menekuk satu arah, sendi engsel. Leher (atlas): menoleh kiri dan kanan, sendi putar.',
        score: 90,
        feedback: 'Sangat baik, semua jenis sendi tepat.',
      },
    ],
  },
  {
    teacher: 1,
    classKey: 'IX',
    title: 'Percobaan Penggaris dan Potongan Kertas',
    description: 'Lakukan percobaan listrik statis sederhana dan jelaskan hasilnya.',
    instructions:
      'Gosokkan penggaris plastik ke rambut kering selama 10 detik, lalu dekatkan ke potongan kertas kecil. Tuliskan apa yang terjadi dan jelaskan dengan konsep perpindahan elektron.',
    deadlineInDays: -2,
    submissionType: 'TEXT',
    submissions: [
      {
        student: 8,
        submittedDaysAgo: 4,
        text: 'Potongan kertas tertarik ke penggaris. Saat digosok, elektron dari rambut pindah ke penggaris sehingga penggaris bermuatan negatif dan menarik kertas.',
        score: 88,
        feedback: 'Penjelasan tepat. Tambahkan juga apa yang terjadi bila udara lembap.',
      },
      {
        student: 9,
        submittedDaysAgo: 3,
        text: 'Kertas menempel di penggaris karena penggaris jadi bermuatan.',
        score: 72,
      },
    ],
  },
  {
    teacher: 2,
    classKey: 'VII',
    title: 'Latihan Soal Bilangan Bulat',
    description: 'Kerjakan sepuluh soal operasi bilangan bulat di buku paket.',
    instructions: 'Kerjakan latihan halaman 24 nomor 1 sampai 10. Tulis cara pengerjaan, bukan hanya jawabannya.',
    deadlineInDays: 10,
    submissionType: 'TEXT',
    submissions: [],
  },
]

async function main() {
  console.log('Seeding database dengan data demo MTs...')

  // Hapus data lama (urutan mengikuti relasi).
  await prisma.grade.deleteMany()
  await prisma.submission.deleteMany()
  await prisma.answer.deleteMany()
  await prisma.question.deleteMany()
  await prisma.quiz.deleteMany()
  await prisma.assignment.deleteMany()
  await prisma.material.deleteMany()
  await prisma.subject.deleteMany()
  await prisma.parentStudent.deleteMany()
  await prisma.parentProfile.deleteMany()
  await prisma.studentProfile.deleteMany()
  await prisma.teacherProfile.deleteMany()
  await prisma.class.deleteMany()
  await prisma.user.deleteMany()

  const password = await bcrypt.hash(PASSWORD, 12)
  const now = Date.now()

  const classIds = {} as Record<ClassKey, string>
  for (const c of CLASSES) {
    const created = await prisma.class.create({
      data: { name: c.name, gradeLevel: c.gradeLevel, academicYear: ACADEMIC_YEAR },
    })
    classIds[c.key] = created.id
  }

  await prisma.user.create({
    data: { email: 'admin@school.com', password, name: 'Admin Tata Usaha', role: 'ADMIN' },
  })

  // teachers[n - 1] adalah teacher{n}. subjectIds[n - 1][kelas] adalah mapel yang diampunya.
  const teachers: { userId: string; profileId: string }[] = []
  const subjectIds: Record<ClassKey, string>[] = []
  for (const [i, t] of TEACHERS.entries()) {
    const user = await prisma.user.create({
      data: {
        email: `teacher${i + 1}@school.com`,
        password,
        name: t.name,
        role: 'TEACHER',
        teacherProfile: { create: {} },
      },
      include: { teacherProfile: true },
    })
    const profileId = user.teacherProfile!.id
    teachers.push({ userId: user.id, profileId })

    const perClass = {} as Record<ClassKey, string>
    for (const c of CLASSES) {
      const subject = await prisma.subject.create({
        data: {
          name: t.subject,
          description: `${t.description} kelas ${c.key}`,
          classId: classIds[c.key],
          teacherId: profileId,
        },
      })
      perClass[c.key] = subject.id
    }
    subjectIds.push(perClass)
  }

  const studentProfileIds: string[] = []
  for (const [i, s] of STUDENTS.entries()) {
    const user = await prisma.user.create({
      data: {
        email: `student${i + 1}@school.com`,
        password,
        name: s.name,
        role: 'STUDENT',
        studentProfile: { create: { classes: { connect: [{ id: classIds[s.classKey] }] } } },
      },
      include: { studentProfile: true },
    })
    studentProfileIds.push(user.studentProfile!.id)
  }

  const parentProfileIds: string[] = []
  for (const [i, name] of PARENTS.entries()) {
    const user = await prisma.user.create({
      data: {
        email: `parent${i + 1}@school.com`,
        password,
        name,
        role: 'PARENT',
        parentProfile: { create: { studentLinks: { create: { studentId: studentProfileIds[i] } } } },
      },
      include: { parentProfile: true },
    })
    parentProfileIds.push(user.parentProfile!.id)
  }
  for (const link of EXTRA_PARENT_LINKS) {
    await prisma.parentStudent.create({
      data: { parentId: parentProfileIds[link.parent - 1], studentId: studentProfileIds[link.student - 1] },
    })
  }

  for (const m of MATERIALS) {
    await prisma.material.create({
      data: {
        title: m.title,
        description: m.description,
        content: m.content,
        fileType: 'TEXT',
        status: m.status,
        subjectId: subjectIds[m.teacher - 1][m.classKey],
        classId: classIds[m.classKey],
        teacherId: teachers[m.teacher - 1].userId,
      },
    })
  }

  // Kuis belum punya pengerjaan: skor kuis baru boleh ada setelah penilaian otomatis
  // (feat/penilaian-otomatis-kuis) menyimpan jawaban siswa.
  let questionCount = 0
  for (const q of QUIZZES) {
    await prisma.quiz.create({
      data: {
        title: q.title,
        description: q.description,
        timeLimit: q.timeLimit,
        maxScore: 100,
        subjectId: subjectIds[q.teacher - 1][q.classKey],
        classId: classIds[q.classKey],
        teacherId: teachers[q.teacher - 1].userId,
        questions: {
          create: q.questions.map((question, qi) => ({
            questionText: question.text,
            questionType: 'MULTIPLE_CHOICE' as const,
            orderIndex: qi,
            answers: {
              create: question.options.map((option, oi) => ({
                answerText: option,
                isCorrect: oi === question.key,
                orderIndex: oi,
              })),
            },
          })),
        },
      },
    })
    questionCount += q.questions.length
  }

  // Nilai tugas: Grade menyalin Submission.score supaya halaman tugas dan rekap nilai sama (B16).
  let submissionCount = 0
  let gradeCount = 0
  for (const a of ASSIGNMENTS) {
    const teacher = teachers[a.teacher - 1]
    const subjectId = subjectIds[a.teacher - 1][a.classKey]
    // Tenggat pukul 23.59 waktu server pada hari yang ditentukan.
    const deadline = new Date(now + a.deadlineInDays * DAY)
    deadline.setHours(23, 59, 0, 0)
    const assignment = await prisma.assignment.create({
      data: {
        title: a.title,
        description: a.description,
        instructions: a.instructions,
        deadline,
        maxScore: 100,
        submissionType: a.submissionType,
        subjectId,
        classId: classIds[a.classKey],
        teacherId: teacher.userId,
      },
    })

    for (const s of a.submissions) {
      const studentId = studentProfileIds[s.student - 1]
      const submittedAt = new Date(now - s.submittedDaysAgo * DAY)
      const graded = s.score !== undefined
      await prisma.submission.create({
        data: {
          studentId,
          assignmentId: assignment.id,
          submissionText: s.text,
          submittedAt,
          isLate: submittedAt > deadline,
          score: s.score ?? null,
          feedback: s.feedback ?? null,
          gradedBy: graded ? teacher.userId : null,
          gradedAt: graded ? new Date(now - DAY / 2) : null,
        },
      })
      submissionCount++

      if (graded) {
        await prisma.grade.create({
          data: {
            studentId,
            subjectId,
            assignmentId: assignment.id,
            score: s.score!,
            maxScore: assignment.maxScore,
            percentage: (s.score! / assignment.maxScore) * 100,
            teacherId: teacher.userId,
          },
        })
        gradeCount++
      }
    }
  }

  console.log(`Kelas: ${CLASSES.length}, mapel: ${TEACHERS.length * CLASSES.length}`)
  console.log(`Guru: ${TEACHERS.length}, siswa: ${STUDENTS.length}, orang tua: ${PARENTS.length}`)
  console.log(`Materi: ${MATERIALS.length}, kuis: ${QUIZZES.length} (${questionCount} soal), tugas: ${ASSIGNMENTS.length}`)
  console.log(`Pengumpulan tugas: ${submissionCount}, nilai: ${gradeCount}`)
  console.log('')
  console.log(`Akun demo (password ${PASSWORD}):`)
  console.log('  admin@school.com')
  console.log('  teacher1@school.com  (IPA, kelas VII-A, VIII-A, IX-A)')
  console.log('  student1@school.com  (VII-A)')
  console.log('  parent1@school.com   (orang tua student1 dan student8)')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
