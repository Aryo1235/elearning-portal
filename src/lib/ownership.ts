import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import type { ApiUser } from '@/lib/api-guard'
import { isUuid } from '@/lib/ids'

/**
 * Mapel yang boleh dipakai user untuk membuat materi, tugas, atau kuis.
 *
 * Subject.teacherId merujuk TeacherProfile.id, sedangkan sesi menyimpan User.id (B3),
 * jadi kepemilikan dicek lewat relasi teacher.userId. Guru hanya mendapat mapel yang
 * diampunya; admin boleh memakai mapel mana pun. Mapel atau kelas nonaktif tidak bisa dipakai.
 * Mengembalikan null bila tidak berhak. classId selalu diambil dari sini, bukan dari body.
 * Id yang bukan UUID (mis. berisi NUL) langsung null, tanpa menyentuh basis data.
 */
export async function findWritableSubject(user: ApiUser, subjectId: string) {
  if (!isUuid(subjectId)) return null
  return prisma.subject.findFirst({ where: writableWhere(user, subjectId), select: { id: true, classId: true } })
}

/**
 * Sama dengan findWritableSubject, tetapi di dalam transaksi penyimpan materi, tugas, atau kuis. Baris mapel dikunci
 * FOR SHARE lebih dulu, baru dibaca: admin yang memindah kelas atau menghapus mapel (FOR UPDATE) menunggu sampai
 * data baru tersimpan (lalu menolak dengan 409), atau kiriman ini menunggu admin selesai lalu membaca kelas terbaru
 * (atau null bila mapel sudah dihapus). Jadi classId yang disimpan selalu sama dengan kelas mapelnya.
 */
export async function lockWritableSubject(tx: Prisma.TransactionClient, user: ApiUser, subjectId: string) {
  if (!isUuid(subjectId)) return null
  await tx.$queryRaw`SELECT 1 FROM "Subject" WHERE id = ${subjectId} FOR SHARE`
  return tx.subject.findFirst({ where: writableWhere(user, subjectId), select: { id: true, classId: true } })
}

function writableWhere(user: ApiUser, subjectId: string): Prisma.SubjectWhereInput {
  return {
    id: subjectId,
    isActive: true,
    class: { isActive: true },
    ...(user.role === 'ADMIN' ? {} : { teacher: { userId: user.id } }),
  }
}
