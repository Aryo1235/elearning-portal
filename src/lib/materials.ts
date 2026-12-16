import { DOCUMENT_TYPES, IMAGE_TYPES } from '@/lib/files'
import { prisma } from '@/lib/prisma'
import { removeFileByUrl } from '@/lib/storage'

/** Relasi materi yang dikirim ke halaman guru dan siswa (tipe `Material` di src/types/api.ts). */
export const materialInclude = {
  subject: { include: { class: true } },
  teacher: { select: { name: true, email: true } },
} as const

/** Folder berkas materi milik satu guru. Tidak memakai id materi, karena berkas diunggah sebelum materinya dibuat. */
export const materialFolder = (userId: string) => `materi/${userId}/`

export type MaterialFileType = 'TEXT' | 'PDF' | 'VIDEO' | 'IMAGE'

interface MaterialFileState {
  fileType: MaterialFileType | null
  fileUrl: string | null
}

interface MaterialFileInput {
  fileType?: MaterialFileType
  fileUrl?: string | null
  filePath?: string
}

type MaterialFilePlan =
  | { ok: false; field: 'fileUrl' | 'filePath'; message: string }
  /** `upload`: `fileUrl` diisi alamat berkas dari `filePath`, setelah berkasnya diperiksa di penyimpanan. */
  | { ok: true; data: { fileType?: MaterialFileType; fileUrl?: string | null }; upload: boolean }

const reject = (field: 'fileUrl' | 'filePath', message: string): MaterialFilePlan => ({ ok: false, field, message })
const keep = (data: { fileType?: MaterialFileType; fileUrl?: string | null }): MaterialFilePlan => ({
  ok: true,
  data,
  upload: false,
})

/**
 * Jenis materi menentukan berkasnya (KT-09, diputuskan 14 Des 2026): Teks tanpa berkas, Video berupa tautan
 * (`fileUrl`), Dokumen (`PDF`) dan Gambar berupa berkas unggahan (`filePath`). `current` adalah materi tersimpan
 * (materi baru: kosong). Tautan atau berkas yang tidak dikirim tetap dipakai selama jenisnya tidak berubah.
 */
export function planMaterialFile(current: MaterialFileState, input: MaterialFileInput): MaterialFilePlan {
  if (input.fileType === undefined && input.fileUrl === undefined && input.filePath === undefined) return keep({})
  const type = input.fileType ?? current.fileType ?? 'TEXT'
  const keepsCurrent = input.fileUrl === undefined && current.fileType === type && current.fileUrl !== null

  if (type === 'TEXT') {
    if (input.filePath !== undefined) return reject('filePath', 'Text materials have no file')
    if (input.fileUrl) return reject('fileUrl', 'Text materials have no link')
    return keep({ fileType: 'TEXT', fileUrl: null })
  }
  if (type === 'VIDEO') {
    if (input.filePath !== undefined) return reject('filePath', 'Videos are added as a link, not uploaded')
    if (input.fileUrl) return keep({ fileType: 'VIDEO', fileUrl: input.fileUrl })
    return keepsCurrent ? keep({ fileType: 'VIDEO' }) : reject('fileUrl', 'Video link is required')
  }
  if (input.fileUrl) return reject('fileUrl', 'Documents and images must be uploaded, not linked')
  if (input.filePath !== undefined) return { ok: true, data: { fileType: type }, upload: true }
  return keepsCurrent ? keep({ fileType: type }) : reject('filePath', 'File is required')
}

/** Jenis berkas untuk materi Gambar atau Dokumen. */
export const materialFileTypes = (type?: string) => (type === 'IMAGE' ? IMAGE_TYPES : DOCUMENT_TYPES)

/**
 * Menghapus berkas materi lama dari penyimpanan bila tidak ada materi lain yang memakainya, dan hanya bila berkas itu
 * ada di folder materi guru pemiliknya. Dipanggil setelah transaksi selesai; kegagalan hanya dicatat karena
 * perubahan materinya sudah tersimpan.
 */
export async function removeUnusedMaterialFile(url: string, teacherId: string) {
  try {
    const stillUsed = await prisma.material.count({ where: { fileUrl: url } })
    if (stillUsed === 0) await removeFileByUrl(url, materialFolder(teacherId))
  } catch (error) {
    console.error('Error removing material file:', error)
  }
}
