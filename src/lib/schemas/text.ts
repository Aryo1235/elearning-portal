/**
 * PostgreSQL tidak bisa menyimpan karakter NUL (\u0000) di kolom teks; tanpa pemeriksaan ini kiriman
 * seperti itu berakhir 500. Dipakai sebagai `.refine(hasNoNul, NO_NUL_MESSAGE)` di semua teks bebas.
 */
export const hasNoNul = (value: string) => !value.includes('\u0000')

export const NO_NUL_MESSAGE = 'Text contains an invalid character'
