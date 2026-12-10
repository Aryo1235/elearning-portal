/**
 * Semua id di basis data adalah UUID (@default(uuid())). Id lain, termasuk yang berisi karakter NUL
 * yang ditolak PostgreSQL, dijawab 404 sebelum menyentuh basis data, bukan 500.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isUuid(value: string) {
  return UUID.test(value)
}
