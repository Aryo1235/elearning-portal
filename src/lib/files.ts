/** Bagian berkas yang dipakai server dan halaman. Tidak memuat kunci penyimpanan (lihat storage.ts). */

const MEGABYTE = 1024 * 1024

/**
 * Batas satu berkas di paket gratis Supabase. Portal sendiri tidak membatasi jenis maupun ukuran (KT-09);
 * angka ini hanya dipakai supaya pengguna diberi tahu sebelum mengunggah berkas yang pasti ditolak penyimpanan.
 */
export const STORAGE_MAX_MB = 50
const STORAGE_MAX_BYTES = STORAGE_MAX_MB * MEGABYTE

/** Alasan berkas tidak bisa dikirim, diperiksa sebelum mengunggah. */
export function fileProblem(file: File): 'empty' | 'tooLarge' | null {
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
