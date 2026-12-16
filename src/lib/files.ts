/** Bagian berkas yang dipakai server dan halaman. Tidak memuat kunci penyimpanan (lihat storage.ts). */

const MEGABYTE = 1024 * 1024

/**
 * Batas satu berkas di paket gratis Supabase, ditegakkan oleh penyimpanan. Diperiksa juga di form supaya pengguna
 * diberi tahu sebelum mengunggah berkas yang pasti ditolak.
 */
export const STORAGE_MAX_MB = 50
const STORAGE_MAX_BYTES = STORAGE_MAX_MB * MEGABYTE

/** Jenis berkas yang diterima portal, dikenali dari akhiran namanya (KT-09 dan NFR-16, diputuskan 16 Des 2026). */
export const DOCUMENT_TYPES: readonly string[] = ['pdf', 'doc', 'docx', 'ppt', 'pptx']
export const IMAGE_TYPES: readonly string[] = ['jpg', 'jpeg', 'png']
/** Jawaban siswa dan lampiran tugas: dokumen atau gambar. */
export const UPLOAD_TYPES: readonly string[] = [...DOCUMENT_TYPES, ...IMAGE_TYPES]

/** Pesan penolakan di API; form menampilkan terjemahannya sendiri. */
export const FILE_TYPE_MESSAGE = 'File type is not allowed'

/** Akhiran dibaca dari nama yang sudah diamankan, yaitu nama yang benar-benar dipakai di penyimpanan. */
export function hasAllowedType(name: string, types: readonly string[] = UPLOAD_TYPES) {
  const safe = safeFileName(name)
  const dot = safe.lastIndexOf('.')
  return dot > 0 && types.includes(safe.slice(dot + 1).toLowerCase())
}

/** Isi atribut `accept`, supaya jendela pilih berkas hanya menawarkan jenis yang diterima. */
export const acceptTypes = (types: readonly string[]) => types.map((type) => `.${type}`).join(',')

/** Alasan berkas tidak bisa dikirim, diperiksa sebelum mengunggah. */
export function fileProblem(
  file: File,
  types: readonly string[] = UPLOAD_TYPES,
): 'type' | 'empty' | 'tooLarge' | null {
  if (!hasAllowedType(file.name, types)) return 'type'
  if (file.size === 0) return 'empty'
  return file.size > STORAGE_MAX_BYTES ? 'tooLarge' : null
}

const MAX_BASE = 100
const MAX_EXTENSION = 10

/**
 * Nama berkas dari perangkat pengguna dijadikan nama yang aman sebagai bagian alamat: hanya huruf dan angka latin,
 * spasi, titik, garis, garis bawah, dan kurung. Tanda baca lain (termasuk `/`) diganti garis bawah.
 */
export function safeFileName(name: string) {
  const plain = name.normalize('NFKD').replace(/[̀-ͯ]/g, '')
  const dot = plain.lastIndexOf('.')
  const clean = (text: string) => text.replace(/[^A-Za-z0-9 ._()-]+/g, '_')
  const base = clean(dot > 0 ? plain.slice(0, dot) : plain)
    .replace(/\s+/g, ' ')
    .replace(/\.{2,}/g, '.')
    .replace(/^[ ._]+|[ .]+$/g, '')
    .slice(0, MAX_BASE)
    .trim()
  const extension = (dot > 0 ? plain.slice(dot + 1) : '').replace(/[^A-Za-z0-9]/g, '').slice(0, MAX_EXTENSION)
  return `${/[A-Za-z0-9]/.test(base) ? base : 'berkas'}${extension ? `.${extension}` : ''}`
}

/** Nama berkas di ujung alamatnya, untuk ditampilkan di halaman. */
export function fileNameFromUrl(url: string) {
  const last = url.split(/[?#]/)[0].split('/').pop() ?? ''
  try {
    return decodeURIComponent(last) || url
  } catch {
    return last || url
  }
}

/** Ukuran berkas yang mudah dibaca, mis. "640 KB" atau "1,2 MB". */
export function formatFileSize(bytes: number, locale: string) {
  if (bytes < MEGABYTE) return `${Math.max(1, Math.round(bytes / 1024)).toLocaleString(locale)} KB`
  return `${(bytes / MEGABYTE).toLocaleString(locale, { maximumFractionDigits: 1 })} MB`
}
