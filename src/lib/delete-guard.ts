import { Prisma } from '@prisma/client'

/**
 * Benar bila database menolak hapus karena masih ada data belajar yang merujuk record itu
 * (onDelete: Restrict, KT-26). Prisma melaporkannya sebagai P2003. Pakai hanya untuk menangkap
 * galat dari perintah hapus: P2003 juga muncul saat membuat record dengan rujukan yang tidak ada.
 * Route hapus membalasnya dengan 409 dan saran menonaktifkan, bukan 500.
 */
export function isDeleteBlocked(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003'
}

/**
 * Benar bila database menolak karena nilai unik sudah dipakai (P2002), mis. email yang didaftarkan bersamaan.
 * `model` membatasi ke tabel tertentu (`meta.modelName`, mis. 'User' untuk email atau 'ParentStudent' untuk tautan
 * orang tua-anak), supaya satu galat tidak dijawab dengan pesan milik tabel lain.
 */
export function isUniqueViolation(error: unknown, model?: Prisma.ModelName): boolean {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') return false
  return model === undefined || error.meta?.modelName === model
}
