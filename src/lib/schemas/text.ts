/**
 * PostgreSQL tidak bisa menyimpan karakter NUL (\u0000) di kolom teks; tanpa pemeriksaan ini kiriman
 * seperti itu berakhir 500. Dipakai sebagai `.refine(hasNoNul, NO_NUL_MESSAGE)` di semua teks bebas.
 */
export const hasNoNul = (value: string) => !value.includes('\u0000')

export const NO_NUL_MESSAGE = 'Text contains an invalid character'

/**
 * Surrogate UTF-16 tunggal (mis. "\ud800", sah di JSON) ditolak Prisma saat query dan kiriman seperti itu
 * berakhir 500. Dipakai sebagai `.refine(isWellFormedText, NO_NUL_MESSAGE)`.
 */
export const isWellFormedText = (value: string) => value.isWellFormed()

/**
 * Merapikan nama sebelum divalidasi dan dibandingkan dengan nama lain: bentuk Unicode NFC, karakter format tak
 * terlihat (zero-width space, BOM, soft hyphen, tanda arah teks; kategori Cf) dibuang, dan semua jenis spasi
 * (termasuk NBSP dan spasi ganda) disatukan menjadi satu spasi biasa. Tanpa ini "IPA" dan "IPA​" atau
 * "Bahasa  Arab" dan "Bahasa Arab" lolos cek nama kembar. Dipakai sebagai `z.preprocess(normalizeName, ...)`.
 */
export const normalizeName = (value: unknown) =>
  typeof value === 'string' ? value.normalize('NFC').replace(/\p{Cf}/gu, '').replace(/\s+/g, ' ').trim() : value
